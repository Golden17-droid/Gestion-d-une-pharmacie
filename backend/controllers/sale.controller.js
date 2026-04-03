const Sale = require('../models/sale.model');

// Récupérer toutes les ventes (pour Admin)
exports.getAllSales = async (req, res) => {
    try {
        const sales = await Sale.findAll();
        res.json(sales);
    } catch (error) {
        console.error('Error fetching sales:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des ventes', error: error.message });
    }
};

// Récupérer les ventes d'un pharmacien
exports.getMySales = async (req, res) => {
    try {
        const userId = req.params.userId;
        const sales = await Sale.findByUserId(userId);
        res.json(sales);
    } catch (error) {
        console.error('Error fetching user sales:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des ventes', error: error.message });
    }
};

// Récupérer une vente par ID avec les détails
exports.getSale = async (req, res) => {
    try {
        const sale = await Sale.findById(req.params.id);
        if (!sale) {
            return res.status(404).json({ message: 'Vente non trouvée' });
        }
        res.json(sale);
    } catch (error) {
        console.error('Error fetching sale:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération de la vente', error: error.message });
    }
};

// Créer une nouvelle vente
exports.createSale = async (req, res) => {
    try {
        const { user_id, client_name, client_phone, total_amount, items } = req.body;

        if (!user_id || !total_amount || !items || items.length === 0) {
            return res.status(400).json({ message: 'Données de vente incomplètes' });
        }

        const newId = await Sale.create({ user_id, client_name, client_phone, total_amount, items });
        const newSale = await Sale.findById(newId);

        res.status(201).json(newSale);
    } catch (error) {
        console.error('Error creating sale:', error);
        res.status(500).json({ message: 'Erreur lors de la création de la vente', error: error.message });
    }
};

// Statistiques des ventes
exports.getStats = async (req, res) => {
    try {
        const stats = await Sale.getStats();
        res.json(stats);
    } catch (error) {
        console.error('Error fetching sales stats:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des statistiques', error: error.message });
    }
};

// Supprimer une vente (admin)
exports.deleteSale = async (req, res) => {
    try {
        const result = await Sale.delete(req.params.id);
        if (!result) {
            return res.status(404).json({ message: 'Vente non trouvée' });
        }
        res.json({ message: 'Vente supprimée avec succès' });
    } catch (error) {
        console.error('Error deleting sale:', error);
        res.status(500).json({ message: 'Erreur lors de la suppression de la vente', error: error.message });
    }
};
