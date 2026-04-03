const db = require('./config/db');

const verify = async () => {
    try {
        const [users] = await db.execute('SELECT * FROM users');
        console.log('Users found:', users);
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

verify();
