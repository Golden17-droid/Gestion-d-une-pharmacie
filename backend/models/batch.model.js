const db = require('../config/db');

class Batch {
    // Récupérer tous les lots d'un médicament, triés par date d'expiration (FEFO)
    static async findByMedicineId(medicineId) {
        const [rows] = await db.execute(`
            SELECT * FROM medicine_batches 
            WHERE medicine_id = ? AND quantity > 0
            ORDER BY expiry_date ASC
        `, [medicineId]);
        return rows;
    }

    // Créer un nouveau lot
    static async create(batchData) {
        const { medicine_id, batch_number, quantity, expiry_date } = batchData;
        const [result] = await db.execute(
            'INSERT INTO medicine_batches (medicine_id, batch_number, quantity, expiry_date) VALUES (?, ?, ?, ?)',
            [medicine_id, batch_number || null, quantity, expiry_date]
        );
        return result.insertId;
    }

    // Mettre à jour la quantité d'un lot
    static async updateQuantity(batchId, quantityChange) {
        await db.execute(
            'UPDATE medicine_batches SET quantity = quantity + ? WHERE id = ?',
            [quantityChange, batchId]
        );
    }

    // Récupérer les lots expirant bientôt (tous médicaments confondus)
    static async getExpiringSoon(days = 90) {
        const [rows] = await db.execute(`
            SELECT b.*, m.name as medicine_name 
            FROM medicine_batches b
            JOIN medicines m ON b.medicine_id = m.id
            WHERE b.expiry_date <= DATE_ADD(CURDATE(), INTERVAL ? DAY)
            AND b.quantity > 0
            ORDER BY b.expiry_date ASC
        `, [days]);
        return rows;
    }

    // Récupérer le stock total d'un médicament (somme des lots)
    static async getTotalStock(medicineId) {
        const [rows] = await db.execute(
            'SELECT SUM(quantity) as total FROM medicine_batches WHERE medicine_id = ? AND expiry_date >= CURDATE()',
            [medicineId]
        );
        return rows[0].total || 0;
    }
}

module.exports = Batch;
