const db = require('./config/db');
const bcrypt = require('bcryptjs');

const seedUsers = async () => {
    try {
        console.log('Seeding users...');

        // Check if users exist
        const [users] = await db.execute('SELECT * FROM users');
        if (users.length > 0) {
            console.log('Users already exist. Skipping seed.');
            process.exit(0);
        }

        const password = await bcrypt.hash('password', 10);

        // Insert Admin
        await db.execute(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
            ['Admin User', 'admin@admin.com', password, 'admin']
        );
        console.log('Admin user created: admin@admin.com / password');

        // Insert Pharmacist
        await db.execute(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
            ['Pharmacist User', 'pharma@pharma.com', password, 'pharmacien']
        );
        console.log('Pharmacist user created: pharma@pharma.com / password');

        console.log('Seeding completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding users:', error);
        process.exit(1);
    }
};

seedUsers();
