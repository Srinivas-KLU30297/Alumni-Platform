const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '../.env' });

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '@Sinu8541',
    database: process.env.DB_NAME || 'alumni_network'
};

async function fixUser() {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected to database');

        const email = 'kancharlajosrinivas.8541@gmail.com';

        const [users] = await connection.execute('SELECT * FROM users WHERE email LIKE ?', ['kancharlajosrinivas.8541@gmail%']);

        if (users.length === 0) {
            console.log('User not found. Creating user...');
            const password = '@Sinu8541';
            const hashedPassword = await bcrypt.hash(password, 10);

            await connection.execute(
                'INSERT INTO users (first_name, last_name, email, password_hash, role, is_verified, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)',
                ['Sinu', 'Kancharla', 'kancharlajosrinivas.8541@gmail.com', hashedPassword, 'alumni', 1, 1]
            );
            console.log('User created successfully.');
        } else {
            console.log('User found:', users[0].email);
            const password = '@Sinu8541';
            const hashedPassword = await bcrypt.hash(password, 10);

            await connection.execute(
                'UPDATE users SET password_hash = ? WHERE id = ?',
                [hashedPassword, users[0].id]
            );
            console.log('Password updated successfully.');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        if (connection) await connection.end();
    }
}

fixUser();
