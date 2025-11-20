const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validateRegister, validateLogin } = require('../middleware/validation');
const { authLimiter } = require('../middleware/rateLimit');
const { authMiddleware } = require('../middleware/auth');

// Register - with validation and rate limiting
router.post('/register', authLimiter, validateRegister, authController.register);

// Login - with validation and rate limiting
router.post('/login', authLimiter, validateLogin, authController.login);

// Verify token (protected route)
router.get('/verify', authMiddleware, authController.verifyToken);

// Forgot password
router.post('/forgot-password', authLimiter, authController.forgotPassword);

// Reset password
router.post('/reset-password', authController.resetPassword);

// Change password (authenticated user)
router.post('/change-password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.userId;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new passwords are required' });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }
    
    const mysql = require('mysql2/promise');
    const bcrypt = require('bcrypt');
    
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '@Sinu8541',
      database: process.env.DB_NAME || 'kl_alumni_db'
    });
    
    // Verify current password
    const [users] = await connection.execute(
      'SELECT password_hash FROM users WHERE id = ?',
      [userId]
    );
    
    if (users.length === 0) {
      await connection.end();
      return res.status(404).json({ error: 'User not found' });
    }
    
    const isValid = await bcrypt.compare(currentPassword, users[0].password_hash);
    if (!isValid) {
      await connection.end();
      return res.status(401).json({ error: 'Current password is incorrect' });
    }
    
    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Update password
    await connection.execute(
      'UPDATE users SET password_hash = ?, updated_at = NOW() WHERE id = ?',
      [hashedPassword, userId]
    );
    
    await connection.end();
    
    res.json({ message: 'Password changed successfully' });
    
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

// Logout (client-side token removal, but log the event)
router.post('/logout', authMiddleware, async (req, res) => {
  try {
    // Optional: Log logout event in database
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Logout failed' });
  }
});

module.exports = router;
