const Medicine = require('../models/medicine.model');

// Récupérer tous les médicaments
exports.getAllMedicines = async (req, res) => {
    try {
        const medicines = await Medicine.findAll();
        res.status(200).json({
            success: true,
            count: medicines.length,
            data: medicines
        });
    } catch (error) {
        console.error('Error fetching medicines:', error);
        res.status(500).json({ message: 'Erreur lors du chargement des médicaments' });
    }
};

// Récupérer un médicament par ID
exports.getMedicineById = async (req, res) => {
    try {
        const medicine = await Medicine.findById(req.params.id);
        if (!medicine) {
            return res.status(404).json({ message: 'Médicament non trouvé' });
        }
        res.status(200).json({ success: true, data: medicine });
    } catch (error) {
        console.error('Error fetching medicine:', error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// Créer un nouveau médicament
exports.createMedicine = async (req, res) => {
    try {
        const { code, name, category, stock, price, expiry_date, supplier_id, min_stock_alert } = req.body;

        // Validation
        if (!code || !name || !price) {
            return res.status(400).json({
                message: 'Veuillez fournir le code, le nom et le prix'
            });
        }

        // Vérifier si le code existe déjà
        const existingMedicine = await Medicine.findByCode(code);
        if (existingMedicine) {
            return res.status(400).json({ message: 'Ce code médicament existe déjà' });
        }

        // Créer le médicament
        const medicineId = await Medicine.create({
            code, name, category, stock, price, expiry_date, supplier_id, min_stock_alert
        });
        const newMedicine = await Medicine.findById(medicineId);

        res.status(201).json({
            success: true,
            message: 'Médicament créé avec succès',
            data: newMedicine
        });
    } catch (error) {
        console.error('Error creating medicine:', error);
        res.status(500).json({ message: 'Erreur lors de la création du médicament' });
    }
};

// Mettre à jour un médicament
exports.updateMedicine = async (req, res) => {
    try {
        const { code, name, category, stock, price, expiry_date, supplier_id, min_stock_alert } = req.body;
        const medicineId = req.params.id;

        // Vérifier si le médicament existe
        const medicine = await Medicine.findById(medicineId);
        if (!medicine) {
            return res.status(404).json({ message: 'Médicament non trouvé' });
        }

        // Vérifier si le nouveau code n'est pas déjà utilisé
        if (code !== medicine.code) {
            const existingMedicine = await Medicine.findByCode(code);
            if (existingMedicine) {
                return res.status(400).json({ message: 'Ce code médicament existe déjà' });
            }
        }

        // Mettre à jour
        const updatedMedicine = await Medicine.update(medicineId, {
            code, name, category, stock, price, expiry_date, supplier_id, min_stock_alert
        });

        res.status(200).json({
            success: true,
            message: 'Médicament mis à jour avec succès',
            data: updatedMedicine
        });
    } catch (error) {
        console.error('Error updating medicine:', error);
        res.status(500).json({ message: 'Erreur lors de la mise à jour' });
    }
};

// Supprimer un médicament
exports.deleteMedicine = async (req, res) => {
    try {
        const medicineId = req.params.id;

        const medicine = await Medicine.findById(medicineId);
        if (!medicine) {
            return res.status(404).json({ message: 'Médicament non trouvé' });
        }

        await Medicine.delete(medicineId);

        res.status(200).json({
            success: true,
            message: 'Médicament supprimé avec succès'
        });
    } catch (error) {
        console.error('Error deleting medicine:', error);
        res.status(500).json({ message: 'Erreur lors de la suppression' });
    }
};

// Médicaments avec stock faible
exports.getLowStock = async (req, res) => {
    try {
        const medicines = await Medicine.getLowStock();
        res.status(200).json({
            success: true,
            count: medicines.length,
            data: medicines
        });
    } catch (error) {
        console.error('Error fetching low stock:', error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// Médicaments bientôt expirés
exports.getExpiringSoon = async (req, res) => {
    try {
        const days = req.query.days || 30;
        const medicines = await Medicine.getExpiringSoon(days);
        res.status(200).json({
            success: true,
            count: medicines.length,
            data: medicines
        });
    } catch (error) {
        console.error('Error fetching expiring medicines:', error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};
