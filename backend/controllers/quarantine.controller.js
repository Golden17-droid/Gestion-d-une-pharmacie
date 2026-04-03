const Quarantine = require('../models/quarantine.model');
const Medicine = require('../models/medicine.model');

// Récupérer tous les articles en quarantaine
exports.getAllQuarantine = async (req, res) => {
    try {
        const items = await Quarantine.findAll();
        res.json(items);
    } catch (error) {
        console.error('Error fetching quarantine items:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des articles en quarantaine' });
    }
};

// Récupérer les articles en attente
exports.getPending = async (req, res) => {
    try {
        const items = await Quarantine.getPending();
        res.json(items);
    } catch (error) {
        console.error('Error fetching pending quarantine:', error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// Récupérer un article par ID
exports.getQuarantineById = async (req, res) => {
    try {
        const item = await Quarantine.findById(req.params.id);
        if (!item) {
            return res.status(404).json({ message: 'Article non trouvé' });
        }
        res.json(item);
    } catch (error) {
        console.error('Error fetching quarantine item:', error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// Ajouter un article en quarantaine (et réduire le stock)
exports.createQuarantine = async (req, res) => {
    try {
        const { medicine_id, reason, batch_number, added_by } = req.body;

        if (!medicine_id || !added_by) {
            return res.status(400).json({ message: 'medicine_id et added_by sont requis' });
        }

        // Vérifier le médicament et le stock global
        const medicine = await Medicine.findById(medicine_id);
        if (!medicine) {
            return res.status(404).json({ message: 'Médicament non trouvé' });
        }

        const db = require('../config/db');

        // Calculer la quantité exacte de lots expirés
        const [expiredBatches] = await db.execute(
            'SELECT SUM(quantity) as total_expired FROM medicine_batches WHERE medicine_id = ? AND quantity > 0 AND expiry_date < CURDATE()',
            [medicine_id]
        );
        const quantityToQuarantine = parseInt(expiredBatches[0].total_expired || 0);

        if (quantityToQuarantine === 0) {
            return res.status(400).json({ message: "Aucun lot de ce médicament n'est actuellement périmé." });
        }

        if (medicine.stock < quantityToQuarantine) {
            return res.status(400).json({ message: 'Stock global incohérent (inférieur au stock expiré)' });
        }

        // 1. Réduire le stock dans les lots (FEFO - expiré uniquement)
        let remainingToDeduct = quantityToQuarantine;
        const [batches] = await db.execute(
            'SELECT id, quantity FROM medicine_batches WHERE medicine_id = ? AND quantity > 0 AND expiry_date < CURDATE() ORDER BY expiry_date ASC',
            [medicine_id]
        );

        for (const batch of batches) {
            if (remainingToDeduct <= 0) break;
            const deduction = Math.min(batch.quantity, remainingToDeduct);
            await db.execute(
                'UPDATE medicine_batches SET quantity = quantity - ? WHERE id = ?',
                [deduction, batch.id]
            );
            remainingToDeduct -= deduction;
        }

        // 2. Réduire le stock global du médicament
        await Medicine.updateStock(medicine_id, -quantityToQuarantine);

        // 3. Recalculer immédiatement la date d'expiration pour ce médicament (pour éviter les dates fantômes)
        const [validBatches] = await db.execute(
            `SELECT MIN(expiry_date) as next_expiry FROM medicine_batches WHERE medicine_id = ? AND quantity > 0 AND expiry_date >= CURDATE()`,
            [medicine_id]
        );
        const nextExpiry = validBatches[0]?.next_expiry || null;
        await db.execute('UPDATE medicines SET expiry_date = ? WHERE id = ?', [nextExpiry, medicine_id]);

        // 4. Créer l'entrée en quarantaine
        const newId = await Quarantine.create({
            medicine_id,
            quantity: quantityToQuarantine,
            reason: reason || 'Périmé',
            batch_number,
            added_by
        });

        const newItem = await Quarantine.findById(newId);

        res.status(201).json({
            message: 'Article ajouté en quarantaine',
            data: newItem
        });
    } catch (error) {
        console.error('Error creating quarantine item:', error);
        res.status(500).json({ message: 'Erreur lors de l\'ajout en quarantaine' });
    }
};

// Supprimer un article de la quarantaine
exports.deleteQuarantine = async (req, res) => {
    try {
        const result = await Quarantine.delete(req.params.id);
        if (!result) {
            return res.status(404).json({ message: 'Article non trouvé' });
        }
        res.json({ message: 'Article supprimé de la quarantaine' });
    } catch (error) {
        console.error('Error deleting quarantine item:', error);
        res.status(500).json({ message: 'Erreur lors de la suppression' });
    }
};

// Marquer comme détruit et mettre à jour la date d'expiration du médicament
exports.markAsDestroyed = async (req, res) => {
    try {
        const item = await Quarantine.findById(req.params.id);
        if (!item) {
            return res.status(404).json({ message: 'Article non trouvé' });
        }

        // Marquer comme détruit
        await Quarantine.markAsDestroyed(req.params.id);

        // Recalculer la date d'expiration du médicament à partir des lots restants valides
        const db = require('../config/db');
        const [batches] = await db.execute(
            `SELECT MIN(expiry_date) as next_expiry 
             FROM medicine_batches 
             WHERE medicine_id = ? AND quantity > 0 AND expiry_date >= CURDATE()`,
            [item.medicine_id]
        );

        const nextExpiry = batches[0]?.next_expiry || null;

        // Mettre à jour la date d'expiration du médicament
        await db.execute(
            'UPDATE medicines SET expiry_date = ? WHERE id = ?',
            [nextExpiry, item.medicine_id]
        );

        const updatedItem = await Quarantine.findById(req.params.id);
        res.json({
            message: 'Article marqué comme détruit',
            data: updatedItem
        });
    } catch (error) {
        console.error('Error marking as destroyed:', error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// Détruire tous les articles en quarantaine (pending)
exports.destroyAll = async (req, res) => {
    try {
        const db = require('../config/db');

        // Récupérer tous les articles pending
        const pendingItems = await Quarantine.getPending();

        if (pendingItems.length === 0) {
            return res.status(400).json({ message: 'Aucun article en quarantaine à détruire' });
        }

        // Marquer tous comme détruits
        await db.execute(
            `UPDATE quarantine SET status = 'destroyed', destroyed_at = NOW() WHERE status = 'pending'`
        );

        // Recalculer la date d'expiration pour chaque médicament concerné
        const medicineIds = [...new Set(pendingItems.map(item => item.medicine_id))];

        for (const medicineId of medicineIds) {
            const [batches] = await db.execute(
                `SELECT MIN(expiry_date) as next_expiry 
                 FROM medicine_batches 
                 WHERE medicine_id = ? AND quantity > 0 AND expiry_date >= CURDATE()`,
                [medicineId]
            );

            const nextExpiry = batches[0]?.next_expiry || null;

            await db.execute(
                'UPDATE medicines SET expiry_date = ? WHERE id = ?',
                [nextExpiry, medicineId]
            );
        }

        res.json({
            message: `${pendingItems.length} article(s) détruit(s) avec succès`,
            count: pendingItems.length
        });
    } catch (error) {
        console.error('Error destroying all quarantine items:', error);
        res.status(500).json({ message: 'Erreur lors de la destruction' });
    }
};

// Compter les articles en quarantaine
exports.countQuarantine = async (req, res) => {
    try {
        const count = await Quarantine.count();
        res.json({ count });
    } catch (error) {
        console.error('Error counting quarantine:', error);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};
