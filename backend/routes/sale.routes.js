const express = require('express');
const router = express.Router();
const saleController = require('../controllers/sale.controller');

// Routes pour les ventes
router.get('/', saleController.getAllSales);
router.get('/stats', saleController.getStats);
router.get('/user/:userId', saleController.getMySales);
router.get('/:id', saleController.getSale);
router.post('/', saleController.createSale);
router.delete('/:id', saleController.deleteSale);

module.exports = router;
