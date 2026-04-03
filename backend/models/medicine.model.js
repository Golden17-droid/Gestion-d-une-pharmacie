const db = require('../config/db');

class Medicine {
    // Trouver tous les médicaments avec le nom du fournisseur
    static async findAll() {
        const [rows] = await db.execute(`
            SELECT m.*, s.name as supplier_name 
            FROM medicines m 
            LEFT JOIN suppliers s ON m.supplier_id = s.id 
            ORDER BY m.created_at DESC
        `);
        return rows;
    }

    // Trouver un médicament par ID
    static async findById(id) {
        const [rows] = await db.execute(`
            SELECT m.*, s.name as supplier_name 
            FROM medicines m 
            LEFT JOIN suppliers s ON m.supplier_id = s.id 
            WHERE m.id = ?
        `, [id]);
        return rows[0];
    }

    // Trouver par code
    static async findByCode(code) {
        const [rows] = await db.execute('SELECT * FROM medicines WHERE code = ?', [code]);
        return rows[0];
    }

    // Créer un médicament
    static async create(medicineData) {
        const { code, name, category, stock, price, expiry_date, supplier_id, min_stock_alert } = medicineData;
        const [result] = await db.execute(
            `INSERT INTO medicines (code, name, category, stock, price, expiry_date, supplier_id, min_stock_alert) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [code, name, category, stock || 0, price, expiry_date || null, supplier_id || null, min_stock_alert || 10]
        );
        return result.insertId;
    }

    // Mettre à jour un médicament
    static async update(id, medicineData) {
        const { code, name, category, stock, price, expiry_date, supplier_id, min_stock_alert } = medicineData;
        await db.execute(
            `UPDATE medicines SET code = ?, name = ?, category = ?, stock = ?, price = ?, expiry_date = ?, supplier_id = ?, min_stock_alert = ? 
             WHERE id = ?`,
            [code, name, category, stock, price, expiry_date || null, supplier_id || null, min_stock_alert || 10, id]
        );
        return this.findById(id);
    }

    // Mettre à jour le stock uniquement
    static async updateStock(id, quantity) {
        await db.execute(
            'UPDATE medicines SET stock = stock + ? WHERE id = ?',
            [quantity, id]
        );
        return this.findById(id);
    }

    // Supprimer un médicament
    static async delete(id) {
        const [result] = await db.execute('DELETE FROM medicines WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }

    // Médicaments avec stock faible (alerte dynamique)
    static async getLowStock() {
        const [rows] = await db.execute(`
            SELECT m.*, s.name as supplier_name 
            FROM medicines m 
            LEFT JOIN suppliers s ON m.supplier_id = s.id 
            WHERE m.stock <= m.min_stock_alert
            ORDER BY m.stock ASC
        `);
        return rows;
    }

    // Médicaments bientôt expirés (inclut ceux déjà expirés, exclut ceux entièrement en quarantaine)
    static async getExpiringSoon(days = 30) {
        const [rows] = await db.execute(`
            SELECT m.*, s.name as supplier_name 
            FROM medicines m 
            LEFT JOIN suppliers s ON m.supplier_id = s.id 
            WHERE m.expiry_date <= DATE_ADD(CURDATE(), INTERVAL ? DAY)
            AND m.expiry_date IS NOT NULL
            AND m.stock > 0
            ORDER BY m.expiry_date ASC
        `, [days]);
        return rows;
    }
}

module.exports = Medicine;
