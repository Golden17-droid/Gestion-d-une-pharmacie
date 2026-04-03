const express = require('express');
const router = express.Router();
const restockController = require('../controllers/restock.controller');

// Routes pour les demandes de réapprovisionnement
router.get('/', restockController.getAllRequests);
router.get('/pending/count', restockController.countPending);
router.get('/user/:userId', restockController.getMyRequests);
router.get('/:id', restockController.getRequest);
router.post('/', restockController.createRequest);
router.put('/:id/approve', restockController.approveRequest);
router.put('/:id/reject', restockController.rejectRequest);
router.delete('/:id', restockController.deleteRequest);

module.exports = router;
