const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const updateAdmin = async () => {
    let connection;
    try {
        console.log('Connexion à la base de données...');
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        const newEmail = 'admin@gmail.com';
        const newPassword = 'admin123';
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        console.log(`Mise à jour de l'admin vers ${newEmail}...`);

        // On essaie de mettre à jour l'admin existant ou celui avec l'email par défaut
        const [result] = await connection.execute(
            'UPDATE users SET email = ?, password = ? WHERE role = ? LIMIT 1',
            [newEmail, hashedPassword, 'admin']
        );

        if (result.affectedRows === 0) {
            console.log("Aucun admin trouvé, création d'un nouveau compte...");
            await connection.execute(
                'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
                ['Administrateur', newEmail, hashedPassword, 'admin']
            );
        }

        console.log('Identifiants mis à jour avec succès !');
        console.log(`Email : ${newEmail}`);
        console.log(`Mot de passe : ${newPassword}`);

    } catch (error) {
        console.error('Erreur :', error);
    } finally {
        if (connection) await connection.end();
        process.exit();
    }
};

updateAdmin();
