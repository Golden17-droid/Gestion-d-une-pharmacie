const express = require('express');
const router = express.Router();
const medicineController = require('../controllers/medicine.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

// Routes CRUD médicaments
router.get('/', medicineController.getAllMedicines);
router.get('/low-stock', medicineController.getLowStock);
router.get('/expiring', medicineController.getExpiringSoon);
router.get('/:id', medicineController.getMedicineById);
router.post('/', medicineController.createMedicine);
router.put('/:id', medicineController.updateMedicine);
router.delete('/:id', medicineController.deleteMedicine);

module.exports = router;
