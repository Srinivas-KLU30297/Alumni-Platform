const express = require('express');
const router = express.Router();
const { pool } = require('../server');
const { authMiddleware } = require('../middleware/auth');

// Send connection request
router.post('/request', authMiddleware, async (req, res) => {
  let connection;
  try {
    const senderId = req.user.userId;
    const { receiverId } = req.body;

    if (senderId === receiverId) {
      return res.status(400).json({ error: 'Cannot connect with yourself' });
    }

    connection = await pool.getConnection();

    const [existing] = await connection.query(
      'SELECT * FROM connection_requests WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)',
      [senderId, receiverId, receiverId, senderId]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: 'Connection request already exists' });
    }

    await connection.query(
      'INSERT INTO connection_requests (sender_id, receiver_id, status) VALUES (?, ?, ?)',
      [senderId, receiverId, 'pending']
    );

    res.json({ message: 'Connection request sent' });
  } catch (error) {
    console.error('Connection request error:', error);
    res.status(500).json({ error: 'Failed to send request' });
  } finally {
    if (connection) connection.release();
  }
});

// Get pending requests
router.get('/requests', authMiddleware, async (req, res) => {
  let connection;
  try {
    const userId = req.user.userId;
    connection = await pool.getConnection();

    const [requests] = await connection.query(
      `SELECT cr.*, u.first_name, u.last_name, u.email, u.current_position, u.company
       FROM connection_requests cr
       LEFT JOIN users u ON cr.sender_id = u.id
       WHERE cr.receiver_id = ? AND cr.status = 'pending'
       ORDER BY cr.created_at DESC`,
      [userId]
    );

    res.json(requests);
  } catch (error) {
    console.error('Get requests error:', error);
    res.json([]);
  } finally {
    if (connection) connection.release();
  }
});

// Accept/Decline request
router.put('/request/:id', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userId = req.user.userId;

    connection = await pool.getConnection();

    const [request] = await connection.query(
      'SELECT * FROM connection_requests WHERE id = ? AND receiver_id = ?',
      [id, userId]
    );

    if (request.length === 0) {
      return res.status(404).json({ error: 'Request not found' });
    }

    await connection.query(
      'UPDATE connection_requests SET status = ? WHERE id = ?',
      [status, id]
    );

    if (status === 'accepted') {
      const senderId = request[0].sender_id;
      const receiverId = request[0].receiver_id;

      await connection.query(
        'INSERT INTO connections (user_id_1, user_id_2) VALUES (?, ?)',
        [Math.min(senderId, receiverId), Math.max(senderId, receiverId)]
      );
    }

    res.json({ message: `Request ${status}` });
  } catch (error) {
    console.error('Update request error:', error);
    res.status(500).json({ error: 'Failed to update request' });
  } finally {
    if (connection) connection.release();
  }
});

// Get my connections
router.get('/my-connections', authMiddleware, async (req, res) => {
  let connection;
  try {
    const userId = req.user.userId;
    connection = await pool.getConnection();

    const [connections] = await connection.query(
      `SELECT u.id, u.first_name, u.last_name, u.email, u.current_position, u.company
       FROM connections c
       LEFT JOIN users u ON (CASE WHEN c.user_id_1 = ? THEN c.user_id_2 ELSE c.user_id_1 END) = u.id
       WHERE c.user_id_1 = ? OR c.user_id_2 = ?`,
      [userId, userId, userId]
    );

    res.json(connections);
  } catch (error) {
    console.error('Get connections error:', error);
    res.json([]);
  } finally {
    if (connection) connection.release();
  }
});

// Check connection status
router.get('/status/:userId', authMiddleware, async (req, res) => {
  let connection;
  try {
    const currentUserId = req.user.userId;
    const { userId } = req.params;

    connection = await pool.getConnection();

    const [requests] = await connection.query(
      `SELECT status, sender_id FROM connection_requests 
       WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)`,
      [currentUserId, userId, userId, currentUserId]
    );

    if (requests.length > 0) {
      const request = requests[0];
      res.json({
        status: request.status,
        isSender: request.sender_id === currentUserId
      });
    } else {
      res.json({ status: 'none' });
    }
  } catch (error) {
    console.error('Check status error:', error);
    res.json({ status: 'none' });
  } finally {
    if (connection) connection.release();
  }
});

module.exports = router;
