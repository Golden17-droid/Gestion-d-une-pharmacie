const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Protection des routes
router.use(authMiddleware);

// Endpoint unique pour toutes les notifications de la cloche
router.get('/', notificationController.getNotifications);

module.exports = router;
