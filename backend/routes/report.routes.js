const express = require('express');
const router = express.Router();
const reportController = require('../controllers/report.controller');
const auth = require('../middlewares/auth.middleware');

// Routes protégées pour les rapports
router.get('/stats', auth, reportController.getReportStats);
router.get('/export/excel', auth, reportController.exportExcel);
router.get('/export/pdf', auth, reportController.exportPDF);

module.exports = router;
