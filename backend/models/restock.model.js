const db = require('../config/db');

class RestockRequest {
    // Récupérer toutes les demandes de réapprovisionnement avec les détails
    static async findAll() {
        const [rows] = await db.execute(`
            SELECT 
                rr.id,
                rr.quantity,
                rr.expiry_date,
                rr.status,
                rr.created_at,
                rr.updated_at,
                u.name as pharmacist_name,
                u.id as user_id,
                m.id as medicine_id,
                m.name as medicine_name,
                m.code as medicine_code,
                m.stock as current_stock
            FROM restock_requests rr
            JOIN users u ON rr.user_id = u.id
            JOIN medicines m ON rr.medicine_id = m.id
            ORDER BY rr.created_at DESC
        `);
        return rows;
    }

    // Récupérer les demandes d'un pharmacien spécifique
    static async findByUserId(userId) {
        const [rows] = await db.execute(`
            SELECT 
                rr.id,
                rr.quantity,
                rr.expiry_date,
                rr.status,
                rr.created_at,
                rr.updated_at,
                m.id as medicine_id,
                m.name as medicine_name,
                m.code as medicine_code,
                m.stock as current_stock
            FROM restock_requests rr
            JOIN medicines m ON rr.medicine_id = m.id
            WHERE rr.user_id = ?
            ORDER BY rr.created_at DESC
        `, [userId]);
        return rows;
    }

    // Récupérer une demande par ID
    static async findById(id) {
        const [rows] = await db.execute(`
            SELECT 
                rr.*,
                u.name as pharmacist_name,
                m.name as medicine_name,
                m.stock as current_stock
            FROM restock_requests rr
            JOIN users u ON rr.user_id = u.id
            JOIN medicines m ON rr.medicine_id = m.id
            WHERE rr.id = ?
        `, [id]);
        return rows[0];
    }

    // Créer une nouvelle demande
    static async create(requestData) {
        const { user_id, medicine_id, quantity, expiry_date } = requestData;
        const [result] = await db.execute(
            'INSERT INTO restock_requests (user_id, medicine_id, quantity, expiry_date, status) VALUES (?, ?, ?, ?, ?)',
            [user_id, medicine_id, quantity, expiry_date || null, 'pending']
        );
        return result.insertId;
    }

    // Approuver une demande (et créer un lot)
    static async approve(id) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            const [rows] = await connection.execute('SELECT * FROM restock_requests WHERE id = ?', [id]);
            const request = rows[0];

            if (!request) {
                await connection.rollback();
                return null;
            }

            // Gérer le cas où la date d'expiration est manquante (anciennes demandes)
            const expiryDate = request.expiry_date || new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0];

            // 1. Mettre à jour le statut de la demande
            await connection.execute(
                'UPDATE restock_requests SET status = ? WHERE id = ?',
                ['approved', id]
            );

            // 2. Créer le lot de médicament
            await connection.execute(
                'INSERT INTO medicine_batches (medicine_id, quantity, expiry_date, batch_number) VALUES (?, ?, ?, ?)',
                [request.medicine_id, request.quantity, expiryDate, `RESTOCK-${request.id}`]
            );

            // 3. Mettre à jour le stock total "cache"
            await connection.execute(
                'UPDATE medicines SET stock = stock + ?, expiry_date = LEAST(IFNULL(expiry_date, ?), ?) WHERE id = ?',
                [request.quantity, expiryDate, expiryDate, request.medicine_id]
            );

            await connection.commit();
            return this.findById(id);
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    // Rejeter une demande
    static async reject(id) {
        await db.execute(
            'UPDATE restock_requests SET status = ? WHERE id = ?',
            ['rejected', id]
        );
        return this.findById(id);
    }

    // Supprimer une demande
    static async delete(id) {
        const [result] = await db.execute('DELETE FROM restock_requests WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }

    // Compter les demandes en attente
    static async countPending() {
        const [rows] = await db.execute(
            'SELECT COUNT(*) as count FROM restock_requests WHERE status = ?',
            ['pending']
        );
        return rows[0].count;
    }
}

module.exports = RestockRequest;
