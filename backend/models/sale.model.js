const db = require('../config/db');

class Sale {
    // Récupérer toutes les ventes avec les détails
    static async findAll() {
        const [rows] = await db.execute(`
            SELECT 
                s.id,
                s.invoice_number,
                s.total_amount,
                s.sale_date,
                s.client_name,
                s.client_phone,
                u.id as user_id,
                u.name as pharmacist_name,
                (SELECT COUNT(*) FROM sale_items si WHERE si.sale_id = s.id) as items_count
            FROM sales s
            JOIN users u ON s.user_id = u.id
            ORDER BY s.sale_date DESC
        `);
        return rows;
    }

    // Récupérer les ventes d'un pharmacien spécifique
    static async findByUserId(userId) {
        const [rows] = await db.execute(`
            SELECT 
                s.id,
                s.invoice_number,
                s.total_amount,
                s.sale_date,
                s.client_name,
                s.client_phone,
                u.name as pharmacist_name,
                (SELECT COUNT(*) FROM sale_items si WHERE si.sale_id = s.id) as items_count
            FROM sales s
            JOIN users u ON s.user_id = u.id
            WHERE s.user_id = ?
            ORDER BY s.sale_date DESC
        `, [userId]);
        return rows;
    }

    // Récupérer une vente par ID avec tous les détails et articles
    static async findById(id) {
        const [saleRows] = await db.execute(`
            SELECT 
                s.*,
                u.name as pharmacist_name
            FROM sales s
            JOIN users u ON s.user_id = u.id
            WHERE s.id = ?
        `, [id]);

        if (!saleRows[0]) return null;

        // Récupérer les articles de la vente
        const [itemRows] = await db.execute(`
            SELECT 
                si.id,
                si.quantity,
                si.unit_price,
                si.total_price,
                m.id as medicine_id,
                m.name as medicine_name,
                m.code as medicine_code
            FROM sale_items si
            LEFT JOIN medicines m ON si.medicine_id = m.id
            WHERE si.sale_id = ?
        `, [id]);

        return {
            ...saleRows[0],
            items: itemRows
        };
    }

    // Créer une nouvelle vente
    static async create(saleData) {
        const { user_id, client_name, client_phone, total_amount, items } = saleData;

        // Générer le numéro de facture
        const invoiceNumber = `INV-${Date.now()}`;

        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Insérer la vente
            const [saleResult] = await connection.execute(
                'INSERT INTO sales (invoice_number, user_id, client_name, client_phone, total_amount) VALUES (?, ?, ?, ?, ?)',
                [invoiceNumber, user_id, client_name || 'Client Anonyme', client_phone || null, total_amount]
            );

            const saleId = saleResult.insertId;

            // Insérer les articles et déduire le stock selon l'algorithme FEFO
            for (const item of items) {
                // 1. Vérifier si des lots existent pour ce médicament
                const [batchStock] = await connection.execute(
                    'SELECT SUM(quantity) as total FROM medicine_batches WHERE medicine_id = ? AND expiry_date >= CURDATE()',
                    [item.medicine_id]
                );

                const hasBatches = batchStock[0].total && batchStock[0].total > 0;

                if (hasBatches) {
                    // Mode FEFO : vérifier le stock des lots non expirés
                    if (batchStock[0].total < item.quantity) {
                        throw new Error(`Stock insuffisant pour le médicament ID: ${item.medicine_id}`);
                    }
                } else {
                    // Fallback : vérifier le stock global dans la table medicines
                    const [medStock] = await connection.execute(
                        'SELECT stock FROM medicines WHERE id = ?',
                        [item.medicine_id]
                    );
                    if (!medStock[0] || medStock[0].stock < item.quantity) {
                        throw new Error(`Stock insuffisant pour le médicament ID: ${item.medicine_id}`);
                    }
                }

                // 2. Insérer l'article de vente
                await connection.execute(
                    'INSERT INTO sale_items (sale_id, medicine_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)',
                    [saleId, item.medicine_id, item.quantity, item.unit_price, item.total_price]
                );

                // 3. Algorithme FEFO : Puiser dans les lots par date d'expiration (si lots existent)
                if (hasBatches) {
                    let remainingToDeduct = item.quantity;
                    const [batches] = await connection.execute(
                        'SELECT id, quantity FROM medicine_batches WHERE medicine_id = ? AND quantity > 0 AND expiry_date >= CURDATE() ORDER BY expiry_date ASC',
                        [item.medicine_id]
                    );

                    for (const batch of batches) {
                        if (remainingToDeduct <= 0) break;

                        const deduction = Math.min(batch.quantity, remainingToDeduct);

                        await connection.execute(
                            'UPDATE medicine_batches SET quantity = quantity - ? WHERE id = ?',
                            [deduction, batch.id]
                        );

                        remainingToDeduct -= deduction;
                    }
                }

                // 4. Mettre à jour le stock "cache" dans la table medicines
                await connection.execute(
                    'UPDATE medicines SET stock = stock - ? WHERE id = ?',
                    [item.quantity, item.medicine_id]
                );

                // 5. Recalculer la date d'expiration du médicament (au cas où le lot le plus proche aurait été épuisé)
                if (hasBatches) {
                    const [validBatches] = await connection.execute(
                        `SELECT MIN(expiry_date) as next_expiry FROM medicine_batches WHERE medicine_id = ? AND quantity > 0 AND expiry_date >= CURDATE()`,
                        [item.medicine_id]
                    );
                    const nextExpiry = validBatches[0]?.next_expiry || null;
                    await connection.execute('UPDATE medicines SET expiry_date = ? WHERE id = ?', [nextExpiry, item.medicine_id]);
                }
            }

            await connection.commit();
            return saleId;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    // Statistiques pour le dashboard admin
    static async getDashboardStats() {
        const [today] = await db.execute(`
            SELECT COALESCE(SUM(total_amount), 0) as revenue, COUNT(*) as count
            FROM sales
            WHERE DATE(sale_date) = CURDATE()
        `);

        const [yesterday] = await db.execute(`
            SELECT COALESCE(SUM(total_amount), 0) as revenue, COUNT(*) as count
            FROM sales
            WHERE DATE(sale_date) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
        `);

        const [month] = await db.execute(`
            SELECT COALESCE(SUM(total_amount), 0) as revenue, COUNT(*) as count
            FROM sales
            WHERE MONTH(sale_date) = MONTH(CURDATE()) AND YEAR(sale_date) = YEAR(CURDATE())
        `);

        const [lastMonth] = await db.execute(`
            SELECT COALESCE(SUM(total_amount), 0) as revenue, COUNT(*) as count
            FROM sales
            WHERE MONTH(sale_date) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) 
            AND YEAR(sale_date) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))
        `);

        // Ventes des 7 derniers jours pour le graphique
        const [weekly] = await db.execute(`
            SELECT 
                DATE_FORMAT(sale_date, '%d/%m') as date,
                DAYNAME(sale_date) as day_en,
                COALESCE(SUM(total_amount), 0) as revenue,
                COUNT(*) as transactions
            FROM (
                SELECT CURDATE() - INTERVAL (a.a + (10 * b.a)) DAY as date
                FROM (SELECT 0 as a UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) as a
                CROSS JOIN (SELECT 0 as a UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) as b
            ) as calendar
            LEFT JOIN sales s ON DATE(s.sale_date) = calendar.date
            WHERE calendar.date > DATE_SUB(CURDATE(), INTERVAL 7 DAY)
            AND calendar.date <= CURDATE()
            GROUP BY calendar.date
            ORDER BY calendar.date ASC
        `);

        // Traduction simplifiée des jours
        const dayMap = {
            'Monday': 'Lun', 'Tuesday': 'Mar', 'Wednesday': 'Mer',
            'Thursday': 'Jeu', 'Friday': 'Ven', 'Saturday': 'Sam', 'Sunday': 'Dim'
        };
        const weeklyStats = weekly.map(w => ({
            ...w,
            day: dayMap[w.day_en] || w.day_en
        }));

        // Top 5 médicaments vendus ce mois-ci
        const [topMedicines] = await db.execute(`
            SELECT 
                m.name,
                SUM(si.quantity) as sold,
                SUM(si.total_price) as revenue
            FROM sale_items si
            JOIN medicines m ON si.medicine_id = m.id
            JOIN sales s ON si.sale_id = s.id
            WHERE MONTH(s.sale_date) = MONTH(CURDATE()) AND YEAR(s.sale_date) = YEAR(CURDATE())
            GROUP BY m.id
            ORDER BY sold DESC
            LIMIT 5
        `);

        return {
            today: today[0],
            yesterday: yesterday[0],
            month: month[0],
            lastMonth: lastMonth[0],
            weekly: weeklyStats,
            topMedicines
        };
    }

    // Statistiques des ventes (Ancienne version pour compatibilité si besoin)
    static async getStats() {
        return this.getDashboardStats();
    }

    // Supprimer une vente (admin seulement)
    static async delete(id) {
        // Les sale_items seront supprimés automatiquement grâce à ON DELETE CASCADE
        const [result] = await db.execute('DELETE FROM sales WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }

    static async getPharmacistDashboardStats(userId) {
        // 1. Ventes du jour (Total et Liste)
        const [todayRows] = await db.execute(`
            SELECT COALESCE(SUM(total_amount), 0) as revenue, COUNT(*) as count
            FROM sales
            WHERE user_id = ? AND DATE(sale_date) = CURDATE()
        `, [userId]);

        const [recentSales] = await db.execute(`
            SELECT id, sale_date as time, total_amount as amount, client_name as items
            FROM sales
            WHERE user_id = ? AND DATE(sale_date) = CURDATE()
            ORDER BY sale_date DESC
            LIMIT 5
        `, [userId]);

        // 2. Performance de la semaine (7 derniers jours)
        const [weeklyRows] = await db.execute(`
            SELECT 
                DATE_FORMAT(dates.date, '%a') as day,
                COALESCE(SUM(s.total_amount), 0) as amount
            FROM (
                SELECT CURDATE() as date
                UNION SELECT DATE_SUB(CURDATE(), INTERVAL 1 DAY)
                UNION SELECT DATE_SUB(CURDATE(), INTERVAL 2 DAY)
                UNION SELECT DATE_SUB(CURDATE(), INTERVAL 3 DAY)
                UNION SELECT DATE_SUB(CURDATE(), INTERVAL 4 DAY)
                UNION SELECT DATE_SUB(CURDATE(), INTERVAL 5 DAY)
                UNION SELECT DATE_SUB(CURDATE(), INTERVAL 6 DAY)
            ) as dates
            LEFT JOIN sales s ON DATE(s.sale_date) = dates.date AND s.user_id = ?
            GROUP BY dates.date
            ORDER BY dates.date ASC
        `, [userId]);

        // Traduction des jours pour le FR (Lun, Mar, etc.)
        const dayMap = { 'Mon': 'Lun', 'Tue': 'Mar', 'Wed': 'Mer', 'Thu': 'Jeu', 'Fri': 'Ven', 'Sat': 'Sam', 'Sun': 'Dim' };
        const weekPerformance = weeklyRows.map(row => ({
            day: dayMap[row.day] || row.day,
            amount: parseFloat(row.amount)
        }));

        return {
            today: {
                total: parseFloat(todayRows[0].revenue),
                count: todayRows[0].count,
                sales: recentSales
            },
            weekPerformance
        };
    }
}

module.exports = Sale;
