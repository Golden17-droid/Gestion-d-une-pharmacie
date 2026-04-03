const db = require('../config/db');

class Quarantine {
    // Récupérer tous les articles en quarantaine
    static async findAll() {
        const [rows] = await db.execute(`
            SELECT 
                q.*,
                m.name as medicine_name,
                m.code as medicine_code,
                u.name as added_by_name
            FROM quarantine q
            LEFT JOIN medicines m ON q.medicine_id = m.id
            LEFT JOIN users u ON q.added_by = u.id
            ORDER BY q.created_at DESC
        `);
        return rows;
    }

    // Récupérer un article en quarantaine par ID
    static async findById(id) {
        const [rows] = await db.execute(`
            SELECT 
                q.*,
                m.name as medicine_name,
                m.code as medicine_code,
                u.name as added_by_name
            FROM quarantine q
            LEFT JOIN medicines m ON q.medicine_id = m.id
            LEFT JOIN users u ON q.added_by = u.id
            WHERE q.id = ?
        `, [id]);
        return rows[0];
    }

    // Ajouter un article en quarantaine
    static async create(data) {
        const { medicine_id, quantity, reason, batch_number, added_by } = data;

        const [result] = await db.execute(
            `INSERT INTO quarantine (medicine_id, quantity, reason, batch_number, added_by) 
             VALUES (?, ?, ?, ?, ?)`,
            [medicine_id, quantity, reason || 'Périmé', batch_number || null, added_by]
        );

        return result.insertId;
    }

    // Mettre à jour un article en quarantaine
    static async update(id, data) {
        const { quantity, reason, status } = data;
        await db.execute(
            `UPDATE quarantine SET quantity = ?, reason = ?, status = ? WHERE id = ?`,
            [quantity, reason, status, id]
        );
        return this.findById(id);
    }

    // Supprimer un article de la quarantaine
    static async delete(id) {
        const [result] = await db.execute('DELETE FROM quarantine WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }

    // Marquer comme détruit
    static async markAsDestroyed(id) {
        await db.execute(
            `UPDATE quarantine SET status = 'destroyed', destroyed_at = NOW() WHERE id = ?`,
            [id]
        );
        return this.findById(id);
    }

    // Compter les articles en quarantaine
    static async count() {
        const [rows] = await db.execute(
            'SELECT COUNT(*) as count FROM quarantine WHERE status = ?',
            ['pending']
        );
        return rows[0].count;
    }

    // Récupérer les articles en attente de destruction
    static async getPending() {
        const [rows] = await db.execute(`
            SELECT 
                q.*,
                m.name as medicine_name,
                m.code as medicine_code,
                u.name as added_by_name
            FROM quarantine q
            LEFT JOIN medicines m ON q.medicine_id = m.id
            LEFT JOIN users u ON q.added_by = u.id
            WHERE q.status = 'pending'
            ORDER BY q.created_at DESC
        `);
        return rows;
    }
}

module.exports = Quarantine;
