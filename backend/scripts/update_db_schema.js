const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'alumni_network'
};

async function updateSchema() {
    let connection;
    try {
        console.log(`Connecting to database: ${dbConfig.database}`);
        connection = await mysql.createConnection(dbConfig);

        // Check if columns exist
        const [columns] = await connection.execute(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME IN ('reset_token', 'reset_token_expires')
    `, [dbConfig.database]);

        const existingColumns = columns.map(c => c.COLUMN_NAME);

        if (!existingColumns.includes('reset_token')) {
            console.log('Adding reset_token column...');
            await connection.execute('ALTER TABLE users ADD COLUMN reset_token VARCHAR(255)');
        } else {
            console.log('reset_token column already exists.');
        }

        if (!existingColumns.includes('reset_token_expires')) {
            console.log('Adding reset_token_expires column...');
            await connection.execute('ALTER TABLE users ADD COLUMN reset_token_expires DATETIME');
        } else {
            console.log('reset_token_expires column already exists.');
        }

        console.log('Schema update complete.');

    } catch (error) {
        console.error('Schema update failed:', error);
    } finally {
        if (connection) await connection.end();
    }
}

updateSchema();
