const Message = require('../models/message.model');

// Récupérer tous les messages
exports.getAllMessages = async (req, res) => {
    try {
        const messages = await Message.findAll();
        res.json(messages);
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des messages', error: error.message });
    }
};

// Récupérer un message par ID
exports.getMessage = async (req, res) => {
    try {
        const message = await Message.findById(req.params.id);
        if (!message) {
            return res.status(404).json({ message: 'Message non trouvé' });
        }
        res.json(message);
    } catch (error) {
        console.error('Error fetching message:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération du message', error: error.message });
    }
};

// Créer un nouveau message
exports.createMessage = async (req, res) => {
    try {
        const { sender_id, content, type } = req.body;

        if (!sender_id || !content) {
            return res.status(400).json({ message: 'sender_id et content sont requis' });
        }

        const newId = await Message.create({ sender_id, content, type });
        const newMessage = await Message.findById(newId);

        res.status(201).json(newMessage);
    } catch (error) {
        console.error('Error creating message:', error);
        res.status(500).json({ message: 'Erreur lors de la création du message', error: error.message });
    }
};

// Marquer un message comme lu
exports.markAsRead = async (req, res) => {
    try {
        const updatedMessage = await Message.markAsRead(req.params.id);
        if (!updatedMessage) {
            return res.status(404).json({ message: 'Message non trouvé' });
        }
        res.json({ message: 'Message marqué comme lu', data: updatedMessage });
    } catch (error) {
        console.error('Error marking message as read:', error);
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
};

// Marquer tous les messages comme lus
exports.markAllAsRead = async (req, res) => {
    try {
        await Message.markAllAsRead();
        res.json({ message: 'Tous les messages marqués comme lus' });
    } catch (error) {
        console.error('Error marking all messages as read:', error);
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
};

// Supprimer un message
exports.deleteMessage = async (req, res) => {
    try {
        const result = await Message.delete(req.params.id);
        if (!result) {
            return res.status(404).json({ message: 'Message non trouvé' });
        }
        res.json({ message: 'Message supprimé avec succès' });
    } catch (error) {
        console.error('Error deleting message:', error);
        res.status(500).json({ message: 'Erreur lors de la suppression du message', error: error.message });
    }
};

// Compter les messages non lus
exports.countUnread = async (req, res) => {
    try {
        const count = await Message.countUnread();
        res.json({ count });
    } catch (error) {
        console.error('Error counting unread messages:', error);
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
};

// Récupérer les messages par type
exports.getMessagesByType = async (req, res) => {
    try {
        const messages = await Message.findByType(req.params.type);
        res.json(messages);
    } catch (error) {
        console.error('Error fetching messages by type:', error);
        res.status(500).json({ message: 'Erreur', error: error.message });
    }
};
