const express = require('express');
const router = express.Router();
const quarantineController = require('../controllers/quarantine.controller');

// Routes pour la quarantaine
router.get('/', quarantineController.getAllQuarantine);
router.get('/pending', quarantineController.getPending);
router.get('/count', quarantineController.countQuarantine);
router.get('/:id', quarantineController.getQuarantineById);
router.post('/', quarantineController.createQuarantine);
router.put('/destroy-all', quarantineController.destroyAll);
router.put('/:id/destroy', quarantineController.markAsDestroyed);
router.delete('/:id', quarantineController.deleteQuarantine);

module.exports = router;
