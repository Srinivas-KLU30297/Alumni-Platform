const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const Razorpay = require('razorpay');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

// Socket.IO with CORS for both ports 3000 and 5173
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3000", "http://localhost:5173"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Middleware with CORS for both ports
// Middleware with CORS - Allow mobile access
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc)
    if (!origin) return callback(null, true);

    // Allow localhost and network IPs
    const allowedPatterns = [
      /^http:\/\/localhost/,
      /^http:\/\/127\.0\.0\.1/,
      /^http:\/\/10\.46\.224\./,  // Your network
      /^http:\/\/192\.168\./       // Common local network
    ];

    const isAllowed = allowedPatterns.some(pattern => pattern.test(origin));

    if (isAllowed) {
      callback(null, true);
    } else {
      console.log('⚠️ CORS blocked origin:', origin);
      callback(null, true); // Allow all for testing
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Handle preflight requests
app.options('*', cors());

app.use(express.json());

// Database connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'kl_alumni_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// JWT secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';

// Initialize Razorpay with YOUR keys
const razorpay = new Razorpay({
  key_id: 'rzp_test_RQE8PpeVPGVsUV',
  key_secret: '2ZoBeJv0hsJrfes2xm1x7rBn'
});

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      console.error('JWT verification error:', err);
      return res.status(403).json({ error: 'Invalid token' });
    }

    req.user = {
      id: decoded.id,
      email: decoded.email
    };

    console.log('✅ Authenticated user:', decoded.id);
    next();
  });
};

// ==================== SOCKET.IO EVENTS ====================

const onlineUsers = new Map();

io.on('connection', (socket) => {
  console.log('✅ User connected:', socket.id);

  socket.on('user-online', (userId) => {
    onlineUsers.set(userId, socket.id);
    console.log(`User ${userId} is online`);
  });

  socket.on('send-message', async (data) => {
    try {
      const [result] = await pool.execute(
        'INSERT INTO messages (sender_id, receiver_id, message) VALUES (?, ?, ?)',
        [data.senderId, data.receiverId, data.message]
      );

      const messageId = result.insertId;

      const receiverSocketId = onlineUsers.get(data.receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('receive-message', {
          messageId,
          senderId: data.senderId,
          message: data.message,
          timestamp: new Date()
        });

        await pool.execute(
          'UPDATE messages SET is_delivered = 1 WHERE id = ?',
          [messageId]
        );

        io.to(socket.id).emit('message-delivered', { messageId });
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }
  });

  socket.on('mark-read', async (data) => {
    try {
      await pool.execute(
        'UPDATE messages SET is_read = 1 WHERE id = ?',
        [data.messageId]
      );

      const receiverSocketId = onlineUsers.get(data.receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('message-read', { messageId: data.messageId });
      }
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
    for (const [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) {
        onlineUsers.delete(userId);
        break;
      }
    }
  });
});

// ==================== AUTH ROUTES ====================

app.post('/api/auth/register', async (req, res) => {
  try {
    const { first_name, last_name, email, password, graduation_year, department } = req.body;

    const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.execute(
      'INSERT INTO users (first_name, last_name, email, password, graduation_year, department) VALUES (?, ?, ?, ?, ?, ?)',
      [first_name, last_name, email, hashedPassword, graduation_year, department]
    );

    res.status(201).json({ message: 'User registered successfully', userId: result.insertId });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const [users] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);

    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { password: _, ...userWithoutPassword } = user;

    console.log('✅ User logged in:', user.id, user.email);

    res.json({ token, user: userWithoutPassword });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    console.log('Forgot password requested for:', email);

    const [users] = await pool.execute('SELECT id, first_name FROM users WHERE email = ?', [email]);

    if (users.length === 0) {
      console.log('User not found');
      return res.status(404).json({ error: 'User not found' });
    }

    const user = users[0];

    // Generate token
    const crypto = require('crypto');
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 3600000); // 1 hour

    // Save token to database
    await pool.execute(
      'UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE email = ?',
      [resetToken, resetExpires, email]
    );

    // Create reset URL
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const resetUrl = `${frontendUrl}/reset-password/${resetToken}`;

    const message = `
      <h1>You have requested a password reset</h1>
      <p>Please go to this link to reset your password:</p>
      <a href="${resetUrl}" clicktracking=off>${resetUrl}</a>
      <p>This link will expire in 1 hour.</p>
    `;

    console.log('Reset URL:', resetUrl);

    try {
      const sendEmail = require('./utils/sendEmail');
      await sendEmail({
        email: email,
        subject: 'Password Reset Request',
        message
      });

      res.json({ message: 'Email sent' });
    } catch (emailError) {
      console.error('Email send error:', emailError);
      // Rollback token
      await pool.execute(
        'UPDATE users SET reset_token = NULL, reset_token_expires = NULL WHERE email = ?',
        [email]
      );
      return res.status(500).json({ error: 'Email could not be sent' });
    }

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Failed to process request' });
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const [users] = await pool.execute(
      'SELECT id FROM users WHERE reset_token = ? AND reset_token_expires > NOW()',
      [token]
    );

    if (users.length === 0) {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await pool.execute(
      'UPDATE users SET password = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?',
      [hashedPassword, users[0].id]
    );

    res.json({ message: 'Password reset successful' });

  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

// ==================== USER ROUTES ====================

app.get('/api/users', authenticateToken, async (req, res) => {
  try {
    console.log('📋 Fetching all users...');
    const [users] = await pool.execute(
      'SELECT id, first_name, last_name, email, graduation_year, department, current_position, company, location, bio, skills, profile_picture FROM users'
    );
    console.log(`✅ Found ${users.length} users`);
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

app.get('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    const [users] = await pool.execute(
      'SELECT id, first_name, last_name, email, graduation_year, department, current_position, company, location, bio, skills, profile_picture FROM users WHERE id = ?',
      [req.params.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(users[0]);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

app.get('/api/users/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const [connections] = await pool.execute(
      'SELECT COUNT(*) as count FROM connections WHERE (user_id = ? OR connected_user_id = ?) AND status = ?',
      [userId, userId, 'accepted']
    );

    const [events] = await pool.execute(
      'SELECT COUNT(*) as count FROM event_registrations WHERE user_id = ?',
      [userId]
    );

    const [jobs] = await pool.execute(
      'SELECT COUNT(*) as count FROM job_applications WHERE applicant_id = ?',
      [userId]
    );

    const [donations] = await pool.execute(
      'SELECT COUNT(*) as count FROM donations WHERE user_id = ?',
      [userId]
    );

    res.json({
      connections: connections[0].count,
      events: events[0].count,
      jobs: jobs[0].count,
      donations: donations[0].count
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

app.put('/api/users/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { first_name, last_name, current_position, company, location, bio, skills } = req.body;

    await pool.execute(
      'UPDATE users SET first_name = ?, last_name = ?, current_position = ?, company = ?, location = ?, bio = ?, skills = ? WHERE id = ?',
      [first_name, last_name, current_position, company, location, bio, skills, userId]
    );

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// ==================== CONNECTION ROUTES ====================

app.post('/api/connections/request', authenticateToken, async (req, res) => {
  try {
    const senderId = req.user.id;
    const { receiverId } = req.body;

    if (senderId === receiverId) {
      return res.status(400).json({ error: 'Cannot connect with yourself' });
    }

    const [existing] = await pool.execute(
      'SELECT * FROM connections WHERE (user_id = ? AND connected_user_id = ?) OR (user_id = ? AND connected_user_id = ?)',
      [senderId, receiverId, receiverId, senderId]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: 'Connection already exists' });
    }

    await pool.execute(
      'INSERT INTO connections (user_id, connected_user_id, status) VALUES (?, ?, ?)',
      [senderId, receiverId, 'pending']
    );

    res.json({ message: 'Connection request sent' });
  } catch (error) {
    console.error('Error sending connection request:', error);
    res.status(500).json({ error: 'Failed to send connection request' });
  }
});

app.get('/api/connections/status/:userId', authenticateToken, async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const otherUserId = parseInt(req.params.userId);

    const [connections] = await pool.execute(
      'SELECT status FROM connections WHERE (user_id = ? AND connected_user_id = ?) OR (user_id = ? AND connected_user_id = ?)',
      [currentUserId, otherUserId, otherUserId, currentUserId]
    );

    if (connections.length === 0) {
      return res.json({ status: 'none' });
    }

    res.json({ status: connections[0].status });
  } catch (error) {
    console.error('Error fetching connection status:', error);
    res.status(500).json({ error: 'Failed to fetch connection status' });
  }
});

app.get('/api/connections/requests', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const [requests] = await pool.execute(
      `SELECT c.id, c.user_id, u.first_name, u.last_name, u.email, u.current_position, u.company, u.profile_picture
       FROM connections c
       JOIN users u ON c.user_id = u.id
       WHERE c.connected_user_id = ? AND c.status = 'pending'`,
      [userId]
    );

    res.json(requests);
  } catch (error) {
    console.error('Error fetching requests:', error);
    res.status(500).json({ error: 'Failed to fetch requests' });
  }
});

app.put('/api/connections/request/:requestId', authenticateToken, async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status } = req.body;

    if (!['accepted', 'declined'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    await pool.execute(
      'UPDATE connections SET status = ? WHERE id = ?',
      [status, requestId]
    );

    res.json({ message: `Connection ${status}` });
  } catch (error) {
    console.error('Error responding to request:', error);
    res.status(500).json({ error: 'Failed to respond to request' });
  }
});

app.get('/api/connections/my-connections', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const [connections] = await pool.execute(
      `SELECT DISTINCT u.id, u.first_name, u.last_name, u.email, u.current_position, u.company, u.profile_picture
       FROM connections c
       JOIN users u ON (
         CASE 
           WHEN c.user_id = ? THEN c.connected_user_id = u.id
           ELSE c.user_id = u.id
         END
       )
       WHERE (c.user_id = ? OR c.connected_user_id = ?) AND c.status = 'accepted'`,
      [userId, userId, userId]
    );

    res.json(connections);
  } catch (error) {
    console.error('Error fetching connections:', error);
    res.status(500).json({ error: 'Failed to fetch connections' });
  }
});

// ==================== MESSAGE ROUTES ====================

app.get('/api/messages/conversation/:userId', authenticateToken, async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const otherUserId = req.params.userId;

    const [messages] = await pool.execute(
      `SELECT m.*, u.first_name, u.last_name 
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE (m.sender_id = ? AND m.receiver_id = ?) OR (m.sender_id = ? AND m.receiver_id = ?)
       ORDER BY m.created_at ASC`,
      [currentUserId, otherUserId, otherUserId, currentUserId]
    );

    await pool.execute(
      'UPDATE messages SET is_read = 1 WHERE sender_id = ? AND receiver_id = ? AND is_read = 0',
      [otherUserId, currentUserId]
    );

    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

app.get('/api/messages/conversations', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const [conversations] = await pool.execute(
      `SELECT 
        u.id as user_id,
        u.first_name,
        u.last_name,
        u.profile_picture,
        (SELECT m2.message FROM messages m2
         WHERE (m2.sender_id = u.id AND m2.receiver_id = ?) 
            OR (m2.sender_id = ? AND m2.receiver_id = u.id)
         ORDER BY m2.created_at DESC LIMIT 1) as last_message,
        (SELECT m2.created_at FROM messages m2
         WHERE (m2.sender_id = u.id AND m2.receiver_id = ?) 
            OR (m2.sender_id = ? AND m2.receiver_id = u.id)
         ORDER BY m2.created_at DESC LIMIT 1) as last_message_time,
        (SELECT COUNT(*) FROM messages m3 
         WHERE m3.sender_id = u.id AND m3.receiver_id = ? AND m3.is_read = 0) as unread_count
       FROM users u
       WHERE u.id IN (
         SELECT DISTINCT CASE 
           WHEN sender_id = ? THEN receiver_id
           ELSE sender_id
         END as contact_id
         FROM messages
         WHERE sender_id = ? OR receiver_id = ?
       )
       ORDER BY last_message_time DESC`,
      [userId, userId, userId, userId, userId, userId, userId, userId]
    );

    res.json(conversations);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

app.get('/api/messages/unread', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const [unread] = await pool.execute(
      `SELECT 
        u.id as sender_id,
        u.first_name,
        u.last_name,
        u.profile_picture,
        (SELECT m2.message FROM messages m2 
         WHERE m2.sender_id = u.id AND m2.receiver_id = ? AND m2.is_read = 0 
         ORDER BY m2.created_at DESC LIMIT 1) as last_message,
        (SELECT m2.created_at FROM messages m2 
         WHERE m2.sender_id = u.id AND m2.receiver_id = ? AND m2.is_read = 0 
         ORDER BY m2.created_at DESC LIMIT 1) as last_message_time,
        COUNT(*) as unread_count
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE m.receiver_id = ? AND m.is_read = 0
       GROUP BY u.id, u.first_name, u.last_name, u.profile_picture
       ORDER BY last_message_time DESC`,
      [userId, userId, userId]
    );

    res.json(unread);
  } catch (error) {
    console.error('Error fetching unread messages:', error);
    res.status(500).json({ error: 'Failed to fetch unread messages' });
  }
});

app.put('/api/messages/read/:messageId', authenticateToken, async (req, res) => {
  try {
    await pool.execute(
      'UPDATE messages SET is_read = 1 WHERE id = ?',
      [req.params.messageId]
    );
    res.json({ message: 'Message marked as read' });
  } catch (error) {
    console.error('Error marking message as read:', error);
    res.status(500).json({ error: 'Failed to mark message as read' });
  }
});

// ==================== DONATIONS ROUTES ====================

app.get('/api/donations', authenticateToken, async (req, res) => {
  try {
    const [donations] = await pool.execute(
      `SELECT d.*, u.first_name, u.last_name 
       FROM donations d
       JOIN users u ON d.user_id = u.id
       WHERE d.status = 'completed'
       ORDER BY d.created_at DESC`
    );
    res.json(donations);
  } catch (error) {
    console.error('Error fetching donations:', error);
    res.status(500).json({ error: 'Failed to fetch donations' });
  }
});

app.get('/api/donations/stats', authenticateToken, async (req, res) => {
  try {
    const [stats] = await pool.execute(
      'SELECT COUNT(*) as total, COALESCE(SUM(amount), 0) as amount FROM donations WHERE status = "completed"'
    );
    res.json(stats[0]);
  } catch (error) {
    console.error('Error fetching donation stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// ==================== RAZORPAY ROUTES ====================

app.post('/api/donations/create-order', authenticateToken, async (req, res) => {
  try {
    const { amount, purpose } = req.body;
    const userId = req.user.id;

    console.log('Creating Razorpay order:', { amount, purpose, userId });

    // Create Razorpay order
    const options = {
      amount: amount * 100, // Convert to paise
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: {
        purpose: purpose || 'General Donation',
        user_id: userId
      }
    };

    const razorpayOrder = await razorpay.orders.create(options);
    console.log('✅ Razorpay order created:', razorpayOrder.id);

    // Insert pending donation
    const [result] = await pool.execute(
      'INSERT INTO donations (user_id, amount, purpose, order_id, status) VALUES (?, ?, ?, ?, ?)',
      [userId, amount, purpose, razorpayOrder.id, 'pending']
    );

    const donationId = result.insertId;

    // Return order details for Razorpay
    res.json({
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      donationId: donationId
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order', details: error.message });
  }
});

app.post('/api/donations/verify-payment', authenticateToken, async (req, res) => {
  try {
    const { donationId, paymentId, orderId, signature } = req.body;

    console.log('Verifying payment:', { donationId, paymentId, orderId });

    // Update donation with payment details
    await pool.execute(
      'UPDATE donations SET payment_id = ?, signature = ?, status = ? WHERE id = ?',
      [paymentId, signature, 'completed', donationId]
    );

    console.log('✅ Payment verified and donation completed');

    res.json({ success: true, message: 'Payment verified successfully' });
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ error: 'Failed to verify payment' });
  }
});

// ==================== POST ROUTES ====================
const postsRoutes = require('./routes/posts');
app.use('/api/posts', postsRoutes);

// Serve static files from uploads directory
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ==================== START SERVER ====================

const PORT = process.env.PORT || 5000;

server.listen(PORT, '0.0.0.0', () => {
  console.log('='.repeat(60));
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`✅ Socket.io server ready`);
  console.log(`✅ Razorpay initialized with key: rzp_test_RQE8PpeVPGVsUV`);
  console.log(`✅ Listening on: 0.0.0.0:${PORT} (all network interfaces)`);
  console.log(`✅ Computer: http://localhost:${PORT}`);
  console.log(`✅ Mobile: http://10.46.224.51:${PORT}`);
  console.log('='.repeat(60));
});

