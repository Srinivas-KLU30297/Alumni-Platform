const express = require('express');
const router = express.Router();
const { pool } = require('../server');
const { authMiddleware } = require('../middleware/auth');

// Get conversation with a user
router.get('/conversation/:userId', authMiddleware, async (req, res) => {
  let connection;
  try {
    const currentUserId = req.user.userId;
    const { userId } = req.params;

    connection = await pool.getConnection();

    const [messages] = await connection.query(
      `SELECT m.*, u.first_name, u.last_name
       FROM messages m
       LEFT JOIN users u ON m.sender_id = u.id
       WHERE (m.sender_id = ? AND m.receiver_id = ?) OR (m.sender_id = ? AND m.receiver_id = ?)
       ORDER BY m.created_at ASC`,
      [currentUserId, userId, userId, currentUserId]
    );

    // Mark all messages from the other user as read and delivered
    await connection.query(
      'UPDATE messages SET is_read = TRUE, is_delivered = TRUE WHERE sender_id = ? AND receiver_id = ? AND is_read = FALSE',
      [userId, currentUserId]
    );

    res.json(messages);
  } catch (error) {
    console.error('Get conversation error:', error);
    res.json([]);
  } finally {
    if (connection) connection.release();
  }
});

// Get all conversations with last message and unread count
router.get('/conversations', authMiddleware, async (req, res) => {
  let connection;
  try {
    const userId = req.user.userId;
    connection = await pool.getConnection();

    const [conversations] = await connection.query(
      `SELECT 
        CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END as user_id,
        u.first_name, 
        u.last_name,
        u.current_position,
        u.company,
        (SELECT message FROM messages m2 
         WHERE (m2.sender_id = user_id AND m2.receiver_id = ?) 
            OR (m2.sender_id = ? AND m2.receiver_id = user_id)
         ORDER BY m2.created_at DESC LIMIT 1) as last_message,
        (SELECT created_at FROM messages m2 
         WHERE (m2.sender_id = user_id AND m2.receiver_id = ?) 
            OR (m2.sender_id = ? AND m2.receiver_id = user_id)
         ORDER BY m2.created_at DESC LIMIT 1) as last_message_time,
        (SELECT COUNT(*) FROM messages m2 
         WHERE m2.sender_id = user_id AND m2.receiver_id = ? AND m2.is_read = FALSE) as unread_count
       FROM messages m
       LEFT JOIN users u ON (CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END) = u.id
       WHERE m.sender_id = ? OR m.receiver_id = ?
       GROUP BY user_id, u.first_name, u.last_name, u.current_position, u.company
       ORDER BY last_message_time DESC`,
      [userId, userId, userId, userId, userId, userId, userId, userId, userId]
    );

    res.json(conversations);
  } catch (error) {
    console.error('Get conversations error:', error);
    res.json([]);
  } finally {
    if (connection) connection.release();
  }
});

// Get unread messages summary (for notifications)
router.get('/unread', authMiddleware, async (req, res) => {
  let connection;
  try {
    const userId = req.user.userId;
    connection = await pool.getConnection();

    const [unreadSummary] = await connection.query(
      `SELECT 
        m.sender_id,
        u.first_name,
        u.last_name,
        COUNT(*) as unread_count,
        MAX(m.message) as last_message,
        MAX(m.created_at) as last_message_time
       FROM messages m
       LEFT JOIN users u ON m.sender_id = u.id
       WHERE m.receiver_id = ? AND m.is_read = FALSE
       GROUP BY m.sender_id, u.first_name, u.last_name
       ORDER BY last_message_time DESC`,
      [userId]
    );

    res.json(unreadSummary);
  } catch (error) {
    console.error('Get unread messages error:', error);
    res.json([]);
  } finally {
    if (connection) connection.release();
  }
});

// Mark message as delivered
router.put('/delivered/:messageId', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { messageId } = req.params;
    connection = await pool.getConnection();

    await connection.query(
      'UPDATE messages SET is_delivered = TRUE WHERE id = ?',
      [messageId]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Mark delivered error:', error);
    res.status(500).json({ error: 'Failed to mark as delivered' });
  } finally {
    if (connection) connection.release();
  }
});

// Mark message as read
router.put('/read/:messageId', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { messageId } = req.params;
    connection = await pool.getConnection();

    await connection.query(
      'UPDATE messages SET is_read = TRUE, is_delivered = TRUE WHERE id = ?',
      [messageId]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ error: 'Failed to mark as read' });
  } finally {
    if (connection) connection.release();
  }
});

// Get unread count for a specific conversation
router.get('/unread-count/:userId', authMiddleware, async (req, res) => {
  let connection;
  try {
    const currentUserId = req.user.userId;
    const { userId } = req.params;
    
    connection = await pool.getConnection();

    const [result] = await connection.query(
      'SELECT COUNT(*) as count FROM messages WHERE sender_id = ? AND receiver_id = ? AND is_read = FALSE',
      [userId, currentUserId]
    );

    res.json({ count: result[0].count });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.json({ count: 0 });
  } finally {
    if (connection) connection.release();
  }
});

module.exports = router;
