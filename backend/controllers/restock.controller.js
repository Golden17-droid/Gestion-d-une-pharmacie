const RestockRequest = require('../models/restock.model');

// Récupérer toutes les demandes (pour Admin)
exports.getAllRequests = async (req, res) => {
    try {
        const requests = await RestockRequest.findAll();
        res.json(requests);
    } catch (error) {
        console.error('Error fetching restock requests:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des demandes', error: error.message });
    }
};

// Récupérer les demandes d'un pharmacien
exports.getMyRequests = async (req, res) => {
    try {
        const userId = req.params.userId;
        const requests = await RestockRequest.findByUserId(userId);
        res.json(requests);
    } catch (error) {
        console.error('Error fetching user restock requests:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des demandes', error: error.message });
    }
};

// Récupérer une demande par ID
exports.getRequest = async (req, res) => {
    try {
        const request = await RestockRequest.findById(req.params.id);
        if (!request) {
            return res.status(404).json({ message: 'Demande non trouvée' });
        }
        res.json(request);
    } catch (error) {
        console.error('Error fetching restock request:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération de la demande', error: error.message });
    }
};

// Créer une nouvelle demande (pharmacien)
exports.createRequest = async (req, res) => {
    try {
        const { user_id, medicine_id, quantity, expiry_date } = req.body;

        if (!user_id || !medicine_id || !quantity) {
            return res.status(400).json({ message: 'user_id, medicine_id et quantity sont requis' });
        }

        const newId = await RestockRequest.create({ user_id, medicine_id, quantity, expiry_date });
        const newRequest = await RestockRequest.findById(newId);

        res.status(201).json(newRequest);
    } catch (error) {
        console.error('Error creating restock request:', error);
        res.status(500).json({ message: 'Erreur lors de la création de la demande', error: error.message });
    }
};

// Approuver une demande (admin)
exports.approveRequest = async (req, res) => {
    try {
        const updatedRequest = await RestockRequest.approve(req.params.id);
        if (!updatedRequest) {
            return res.status(404).json({ message: 'Demande non trouvée' });
        }
        res.json({ message: 'Demande approuvée et stock mis à jour', data: updatedRequest });
    } catch (error) {
        console.error('Error approving restock request:', error);
        res.status(500).json({ message: 'Erreur lors de l\'approbation de la demande', error: error.message });
    }
};

// Rejeter une demande (admin)
exports.rejectRequest = async (req, res) => {
    try {
        const updatedRequest = await RestockRequest.reject(req.params.id);
        if (!updatedRequest) {
            return res.status(404).json({ message: 'Demande non trouvée' });
        }
        res.json({ message: 'Demande rejetée', data: updatedRequest });
    } catch (error) {
        console.error('Error rejecting restock request:', error);
        res.status(500).json({ message: 'Erreur lors du rejet de la demande', error: error.message });
    }
};

// Supprimer une demande
exports.deleteRequest = async (req, res) => {
    try {
        const result = await RestockRequest.delete(req.params.id);
        if (!result) {
            return res.status(404).json({ message: 'Demande non trouvée' });
        }
        res.json({ message: 'Demande supprimée avec succès' });
    } catch (error) {
        console.error('Error deleting restock request:', error);
        res.status(500).json({ message: 'Erreur lors de la suppression de la demande', error: error.message });
    }
};

// Compter les demandes en attente
exports.countPending = async (req, res) => {
    try {
        const count = await RestockRequest.countPending();
        res.json({ count });
    } catch (error) {
        console.error('Error counting pending requests:', error);
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
};
