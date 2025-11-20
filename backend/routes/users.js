const express = require('express');
const router = express.Router();
const { pool } = require('../server');
const { authMiddleware } = require('../middleware/auth');

// Get all users (Alumni Directory)
router.get('/', authMiddleware, async (req, res) => {
  let connection;
  try {
    console.log('📋 Fetching all users...');
    connection = await pool.getConnection();
    
    // Simple query - just get from users table
    const [users] = await connection.query(
      'SELECT id, first_name, last_name, email, current_position, company, graduation_year, department, phone FROM users ORDER BY first_name ASC'
    );
    
    console.log(`✅ Found ${users.length} users`);
    res.json(users);
  } catch (error) {
    console.error('❌ Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users', details: error.message });
  } finally {
    if (connection) connection.release();
  }
});

// Get user by ID
router.get('/:id', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    console.log(`📋 Fetching user ID: ${id}`);
    
    connection = await pool.getConnection();
    
    const [users] = await connection.query(
      'SELECT id, first_name, last_name, email, current_position, company, graduation_year, department, phone FROM users WHERE id = ?',
      [id]
    );
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    console.log(`✅ Found user: ${users[0].first_name}`);
    res.json(users[0]);
  } catch (error) {
    console.error('❌ Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  } finally {
    if (connection) connection.release();
  }
});

module.exports = router;
