const Medicine = require('../models/medicine.model');
const RestockRequest = require('../models/restock.model');
const Batch = require('../models/batch.model');

/**
 * Récupère toutes les notifications système
 * - Stocks faibles (< 10)
 * - Expirations prochaines (30 jours)
 * - Demandes de réapprovisionnement en attente
 */
exports.getNotifications = async (req, res) => {
    try {
        const [lowStock, allBatches, pendingRestocks, expiringMedicines] = await Promise.all([
            Medicine.getLowStock(10),
            Batch.getExpiringSoon(90), // Alertes sur les lots
            RestockRequest.findAll(),
            Medicine.getExpiringSoon(15) // Médicaments expirés ou expirant dans 15 jours
        ]);

        // Filtrer les restocks pour n'avoir que les "pending"
        const filteredRestocks = pendingRestocks.filter(r => r.status === 'pending');

        const notifications = [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // 1. Ajouter les médicaments expirés ou proches de l'expiration (15 jours)
        expiringMedicines.forEach(med => {
            const expiryDate = new Date(med.expiry_date);
            expiryDate.setHours(0, 0, 0, 0);
            const diffDays = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
            const isExpired = diffDays <= 0;

            notifications.push({
                id: `expiry-${med.id}`,
                title: isExpired ? `PÉRIMÉ : ${med.name}` : `Expiration proche : ${med.name}`,
                desc: isExpired
                    ? `Ce médicament est expiré depuis le ${expiryDate.toLocaleDateString('fr-FR')}. Stock: ${med.stock}`
                    : `Expire dans ${diffDays} jour(s) (${expiryDate.toLocaleDateString('fr-FR')}). Stock: ${med.stock}`,
                time: isExpired ? 'CRITIQUE' : 'Attention',
                type: isExpired ? 'danger' : 'warning',
                original_type: 'expiry'
            });
        });

        // 2. Ajouter les stocks faibles (Général par médicament)
        lowStock.forEach(med => {
            notifications.push({
                id: `stock-${med.id}`,
                title: `Stock Faible: ${med.name}`,
                desc: `Il ne reste que ${med.stock} unités au total.`,
                time: "Vérifié à l'instant",
                type: 'warning',
                original_type: 'low_stock'
            });
        });

        // 3. Ajouter les expirations de lots (Précis par lot)
        allBatches.forEach(batch => {
            const expiryDate = new Date(batch.expiry_date);
            expiryDate.setHours(0, 0, 0, 0);

            const isExpired = expiryDate < today;

            notifications.push({
                id: `batch-expiry-${batch.id}`,
                title: isExpired ? `LOT PÉRIMÉ : ${batch.medicine_name}` : `Expiration Lot: ${batch.medicine_name}`,
                desc: isExpired
                    ? `Le lot ${batch.batch_number || '#' + batch.id} (${batch.quantity} pces) a expiré.`
                    : `${batch.quantity} pces (Lot ${batch.batch_number || '#' + batch.id}) expirent le ${expiryDate.toLocaleDateString('fr-FR')}`,
                time: isExpired ? 'CRITIQUE' : 'Attention',
                type: 'danger',
                original_type: 'expiry'
            });
        });

        // 4. Ajouter les réapprovisionnements en attente
        filteredRestocks.forEach(req => {
            notifications.push({
                id: `restock-${req.id}`,
                title: `Réapprovisionnement: ${req.medicine_name}`,
                desc: `Demande de ${req.quantity} unités par ${req.pharmacist_name}`,
                time: new Date(req.created_at).toLocaleDateString('fr-FR'),
                type: 'success',
                original_type: 'restock'
            });
        });

        res.json({
            count: notifications.length,
            notifications: notifications
        });
    } catch (error) {
        console.error('Error in getNotifications:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des notifications' });
    }
};
