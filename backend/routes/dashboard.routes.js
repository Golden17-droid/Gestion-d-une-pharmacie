const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const auth = require('../middlewares/auth.middleware');

// Toutes les routes dashboard sont protégées
router.get('/stats', auth, dashboardController.getAdminStats);
router.get('/pharmacist-stats', auth, dashboardController.getPharmacistStats);

module.exports = router;
