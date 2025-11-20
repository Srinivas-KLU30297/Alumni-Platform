const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { pool } = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: 'rzp_test_RQE8PpeVPGVsUV',
  key_secret: '2ZoBeJv0hsJrfes2xm1x7rBn'
});

// Create donation order
router.post('/create-order', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { amount, purpose } = req.body;
    const userId = req.user.userId;

    const options = {
      amount: amount * 100,
      currency: 'INR',
      receipt: `receipt_${Date.now()}`
    };

    const order = await razorpay.orders.create(options);

    connection = await pool.getConnection();
    const [result] = await connection.query(
      'INSERT INTO donations (user_id, amount, purpose, razorpay_order_id, status) VALUES (?, ?, ?, ?, ?)',
      [userId, amount, purpose, order.id, 'pending']
    );

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      donationId: result.insertId
    });

  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  } finally {
    if (connection) connection.release();
  }
});

// Verify payment
router.post('/verify-payment', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', '2ZoBeJv0hsJrfes2xm1x7rBn')
      .update(body.toString())
      .digest('hex');

    const isValid = expectedSignature === razorpay_signature;
    connection = await pool.getConnection();

    if (isValid) {
      await connection.query(
        'UPDATE donations SET razorpay_payment_id = ?, razorpay_signature = ?, status = ? WHERE razorpay_order_id = ?',
        [razorpay_payment_id, razorpay_signature, 'completed', razorpay_order_id]
      );
      res.json({ success: true });
    } else {
      await connection.query(
        'UPDATE donations SET status = ? WHERE razorpay_order_id = ?',
        ['failed', razorpay_order_id]
      );
      res.status(400).json({ success: false });
    }

  } catch (error) {
    console.error('Verify error:', error);
    res.status(500).json({ error: 'Verification failed' });
  } finally {
    if (connection) connection.release();
  }
});

// Get all donations
router.get('/', authMiddleware, async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    const [donations] = await connection.query(
      `SELECT d.*, u.first_name, u.last_name 
       FROM donations d
       LEFT JOIN users u ON d.user_id = u.id
       WHERE d.status = 'completed'
       ORDER BY d.created_at DESC
       LIMIT 50`
    );
    res.json(donations);
  } catch (error) {
    console.error('Get donations error:', error);
    res.status(500).json({ error: 'Failed to fetch' });
  } finally {
    if (connection) connection.release();
  }
});

// Get my donations
router.get('/my-donations', authMiddleware, async (req, res) => {
  let connection;
  try {
    const userId = req.user.userId;
    connection = await pool.getConnection();
    const [donations] = await connection.query(
      'SELECT * FROM donations WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    res.json(donations);
  } catch (error) {
    console.error('Get my donations error:', error);
    res.status(500).json({ error: 'Failed to fetch' });
  } finally {
    if (connection) connection.release();
  }
});

// Get stats
router.get('/stats', authMiddleware, async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    
    const [totalStats] = await connection.query(
      'SELECT COUNT(*) as total_donations, COALESCE(SUM(amount), 0) as total_amount FROM donations WHERE status = "completed"'
    );

    const [purposeStats] = await connection.query(
      'SELECT purpose, COUNT(*) as count, SUM(amount) as total FROM donations WHERE status = "completed" GROUP BY purpose'
    );

    res.json({
      total: totalStats[0],
      byPurpose: purposeStats
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  } finally {
    if (connection) connection.release();
  }
});

module.exports = router;
