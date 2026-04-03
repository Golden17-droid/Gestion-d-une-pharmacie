const db = require('../config/db');

class Message {
    // Récupérer tous les messages avec les détails de l'expéditeur
    static async findAll() {
        const [rows] = await db.execute(`
            SELECT 
                m.id,
                m.content,
                m.type,
                m.status,
                m.created_at,
                u.id as sender_id,
                u.name as sender_name,
                u.role as sender_role
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            ORDER BY m.created_at DESC
        `);
        return rows;
    }

    // Récupérer un message par ID
    static async findById(id) {
        const [rows] = await db.execute(`
            SELECT 
                m.*,
                u.name as sender_name,
                u.role as sender_role
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.id = ?
        `, [id]);
        return rows[0];
    }

    // Créer un nouveau message
    static async create(messageData) {
        const { sender_id, content, type } = messageData;
        const [result] = await db.execute(
            'INSERT INTO messages (sender_id, content, type, status) VALUES (?, ?, ?, ?)',
            [sender_id, content, type || 'normal', 'unread']
        );
        return result.insertId;
    }

    // Marquer un message comme lu
    static async markAsRead(id) {
        await db.execute(
            'UPDATE messages SET status = ? WHERE id = ?',
            ['read', id]
        );
        return this.findById(id);
    }

    // Marquer tous les messages comme lus
    static async markAllAsRead() {
        await db.execute('UPDATE messages SET status = ?', ['read']);
        return true;
    }

    // Supprimer un message
    static async delete(id) {
        const [result] = await db.execute('DELETE FROM messages WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }

    // Compter les messages non lus
    static async countUnread() {
        const [rows] = await db.execute(
            'SELECT COUNT(*) as count FROM messages WHERE status = ?',
            ['unread']
        );
        return rows[0].count;
    }

    // Récupérer les messages par type
    static async findByType(type) {
        const [rows] = await db.execute(`
            SELECT 
                m.id,
                m.content,
                m.type,
                m.status,
                m.created_at,
                u.name as sender_name,
                u.role as sender_role
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.type = ?
            ORDER BY m.created_at DESC
        `, [type]);
        return rows;
    }
}

module.exports = Message;
