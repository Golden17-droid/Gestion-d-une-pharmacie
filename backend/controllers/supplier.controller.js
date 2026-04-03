const Supplier = require('../models/supplier.model');

exports.getAllSuppliers = async (req, res) => {
    try {
        const suppliers = await Supplier.findAll();
        res.json(suppliers);
    } catch (error) {
        console.error('Error fetching suppliers:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des fournisseurs', error: error.message });
    }
};

exports.getSupplier = async (req, res) => {
    try {
        const supplier = await Supplier.findById(req.params.id);
        if (!supplier) {
            return res.status(404).json({ message: 'Fournisseur non trouvé' });
        }
        res.json(supplier);
    } catch (error) {
        console.error('Error fetching supplier:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération du fournisseur', error: error.message });
    }
};

exports.createSupplier = async (req, res) => {
    try {
        if (!req.body.name) {
            return res.status(400).json({ message: 'Le nom est requis' });
        }

        const newId = await Supplier.create(req.body);
        const newSupplier = await Supplier.findById(newId);

        res.status(201).json(newSupplier);
    } catch (error) {
        console.error('Error creating supplier:', error);
        res.status(500).json({ message: 'Erreur lors de la création du fournisseur', error: error.message });
    }
};

exports.updateSupplier = async (req, res) => {
    try {
        const updatedSupplier = await Supplier.update(req.params.id, req.body);
        if (!updatedSupplier) {
            return res.status(404).json({ message: 'Fournisseur non trouvé pour mise à jour' });
        }
        res.json(updatedSupplier);
    } catch (error) {
        console.error('Error updating supplier:', error);
        res.status(500).json({ message: 'Erreur lors de la mise à jour du fournisseur', error: error.message });
    }
};

exports.deleteSupplier = async (req, res) => {
    try {
        const result = await Supplier.delete(req.params.id);
        if (!result) {
            return res.status(404).json({ message: 'Fournisseur non trouvé' });
        }
        res.json({ message: 'Fournisseur supprimé avec succès' });
    } catch (error) {
        console.error('Error deleting supplier:', error);
        res.status(500).json({ message: 'Erreur lors de la suppression du fournisseur', error: error.message });
    }
};
