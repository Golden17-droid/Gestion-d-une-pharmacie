const express = require('express');
const router = express.Router();
const messageController = require('../controllers/message.controller');

// Routes pour les messages
router.get('/', messageController.getAllMessages);
router.get('/unread/count', messageController.countUnread);
router.get('/type/:type', messageController.getMessagesByType);
router.get('/:id', messageController.getMessage);
router.post('/', messageController.createMessage);
router.put('/:id/read', messageController.markAsRead);
router.put('/read-all', messageController.markAllAsRead);
router.delete('/:id', messageController.deleteMessage);

module.exports = router;
