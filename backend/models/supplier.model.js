const db = require('../config/db');

class Supplier {
    static async findAll() {
        const [rows] = await db.execute('SELECT id, name, contact_person as contact, phone, email, address, created_at, updated_at FROM suppliers ORDER BY name ASC');
        return rows;
    }

    static async findById(id) {
        const [rows] = await db.execute('SELECT id, name, contact_person as contact, phone, email, address, created_at, updated_at FROM suppliers WHERE id = ?', [id]);
        return rows[0];
    }

    static async create(supplierData) {
        const { name, contact, email, phone, address } = supplierData;
        const [result] = await db.execute(
            'INSERT INTO suppliers (name, contact_person, email, phone, address) VALUES (?, ?, ?, ?, ?)',
            [name, contact || null, email || null, phone || null, address || null]
        );
        return result.insertId;
    }

    static async update(id, supplierData) {
        const { name, contact, email, phone, address } = supplierData;
        await db.execute(
            'UPDATE suppliers SET name = ?, contact_person = ?, email = ?, phone = ?, address = ? WHERE id = ?',
            [name, contact, email, phone, address, id]
        );
        return this.findById(id);
    }

    static async delete(id) {
        const [result] = await db.execute('DELETE FROM suppliers WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }
}

module.exports = Supplier;
