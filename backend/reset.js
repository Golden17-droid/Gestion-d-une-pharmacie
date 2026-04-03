const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const reset = async () => {
    let connection;
    try {
        console.log('Connexion à la base de données...');
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('Désactivation des contraintes de clés étrangères...');
        await connection.execute('SET FOREIGN_KEY_CHECKS = 0');

        const tables = [
            'medicine_batches',
            'sale_items',
            'sales',
            'restock_requests',
            'medicines',
            'messages',
            'quarantine',
            'suppliers',
            'users'
        ];

        for (const table of tables) {
            try {
                console.log(`Vidage de la table : ${table}...`);
                await connection.execute(`TRUNCATE TABLE ${table}`);
            } catch (e) {
                console.log(`Note: La table ${table} n'existe peut-être pas ou erreur : ${e.message}`);
            }
        }

        console.log('Réactivation des contraintes de clés étrangères...');
        await connection.execute('SET FOREIGN_KEY_CHECKS = 1');

        console.log('Création des utilisateurs par défaut...');
        const password = await bcrypt.hash('password', 10);

        // Admin
        await connection.execute(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
            ['Admin User', 'admin@admin.com', password, 'admin']
        );
        console.log('Admin créé : admin@admin.com / password');

        // Pharmacien
        await connection.execute(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
            ['Pharmacist User', 'pharma@pharma.com', password, 'pharmacien']
        );
        console.log('Pharmacien créé : pharma@pharma.com / password');

        console.log('Base de données remise à neuf avec succès !');
    } catch (error) {
        console.error('Erreur lors de la réinitialisation :', error);
    } finally {
        if (connection) await connection.end();
        process.exit();
    }
};

reset();
