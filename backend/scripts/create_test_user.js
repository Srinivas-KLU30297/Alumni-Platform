const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function createTestUser() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '@Sinu8541',
            database: 'kl_alumni_db'
        });

        console.log('✅ Connected to database');

        // Create hash for password "test123"
        const hashedPassword = await bcrypt.hash('test123', 10);

        // Delete existing test user if exists
        await connection.execute('DELETE FROM users WHERE email = ?', ['test@example.com']);
        console.log('🗑️  Removed existing test user');

        // Insert test user
        const [result] = await connection.execute(
            'INSERT INTO users (first_name, last_name, email, password, graduation_year, department) VALUES (?, ?, ?, ?, ?, ?)',
            ['Test', 'User', 'test@example.com', hashedPassword, 2020, 'Computer Science']
        );

        console.log('✅ Test user created successfully!');
        console.log('📧 Email: test@example.com');
        console.log('🔑 Password: test123');
        console.log('🆔 User ID:', result.insertId);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        if (connection) await connection.end();
    }
}

createTestUser();
