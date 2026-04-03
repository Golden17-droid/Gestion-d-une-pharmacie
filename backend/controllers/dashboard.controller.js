const Sale = require('../models/sale.model');
const Medicine = require('../models/medicine.model');
const db = require('../config/db');

exports.getAdminStats = async (req, res) => {
    try {
        // 1. Statistiques des ventes (hebdo, top medicines, revenue)
        const saleStats = await Sale.getDashboardStats();

        // 2. Statistiques des médicaments
        const [medCount] = await db.execute('SELECT COUNT(*) as count FROM medicines');
        const lowStock = await Medicine.getLowStock(10);

        // 3. Statistiques des utilisateurs
        const [userCount] = await db.execute('SELECT COUNT(*) as count FROM users WHERE role = "pharmacien"');

        // 4. Activité récente
        // - Dernière ventes
        const [recentSales] = await db.execute(`
            SELECT s.client_name, s.total_amount, s.sale_date, u.name as pharmacist_name
            FROM sales s
            JOIN users u ON s.user_id = u.id
            ORDER BY s.sale_date DESC
            LIMIT 3
        `);

        // - Dernières demandes de réappro
        const [recentRestocks] = await db.execute(`
            SELECT rr.quantity, rr.created_at, u.name as pharmacist_name, m.name as medicine_name
            FROM restock_requests rr
            JOIN users u ON rr.user_id = u.id
            JOIN medicines m ON rr.medicine_id = m.id
            ORDER BY rr.created_at DESC
            LIMIT 2
        `);

        // Formater l'activité récente pour le frontend
        const activity = [];
        recentSales.forEach(s => {
            activity.push({
                type: 'sale',
                user: s.pharmacist_name,
                action: 'a effectué une vente',
                amount: `Ar ${s.total_amount.toLocaleString()}`,
                time: s.sale_date
            });
        });
        recentRestocks.forEach(r => {
            activity.push({
                type: 'restock',
                user: r.pharmacist_name,
                action: 'a demandé un réapprovisionnement',
                item: `${r.medicine_name} x${r.quantity}`,
                time: r.created_at
            });
        });

        // Trier l'activité par date décroissante
        activity.sort((a, b) => new Date(b.time) - new Date(a.time));

        res.json({
            summary: {
                totalMedicines: medCount[0].count,
                totalPharmacists: userCount[0].count,
                todayRevenue: saleStats.today.revenue,
                lowStockCount: lowStock.length
            },
            sales: saleStats,
            recentActivity: activity.slice(0, 5)
        });
    } catch (error) {
        console.error('Erreur stats dashboard admin:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des statistiques', error: error.message });
    }
};

exports.getPharmacistStats = async (req, res) => {
    try {
        const userId = req.user.id;

        // 1. Statistiques des ventes personnelles
        const saleStats = await Sale.getPharmacistDashboardStats(userId);

        // 2. Réapprovisionnements en attente (personnels)
        const [restockRows] = await db.execute(`
            SELECT COUNT(*) as count 
            FROM restock_requests 
            WHERE user_id = ? AND status = 'en_attente'
        `, [userId]);

        // 3. Alertes Critiques (Stock faible ou expiré)
        const lowStock = await Medicine.getLowStock(10);
        const expiring = await Medicine.getExpiringSoon(30);

        res.json({
            summary: {
                todayTotal: saleStats.today.total,
                pendingRestocks: restockRows[0].count,
                criticalAlerts: lowStock.length + expiring.length
            },
            performance: saleStats.weekPerformance,
            recentSales: saleStats.today.sales
        });
    } catch (error) {
        console.error('Erreur stats dashboard pharmacien:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des statistiques', error: error.message });
    }
};
