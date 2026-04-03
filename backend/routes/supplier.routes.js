const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplier.controller');

// Routes pour les fournisseurs
router.get('/', supplierController.getAllSuppliers);
router.get('/:id', supplierController.getSupplier);
router.post('/', supplierController.createSupplier);
router.put('/:id', supplierController.updateSupplier);
router.delete('/:id', supplierController.deleteSupplier);

module.exports = router;
