const express = require('express');
const router = express.Router();

// Import all route modules
const authRoutes = require('./auth');
const userRoutes = require('./users');
const jobRoutes = require('./jobs');
const eventRoutes = require('./events');
const postRoutes = require('./posts');
const donationRoutes = require('./donations');
const profileRoutes = require('./profiles');
const adminRoutes = require('./admin');
const analyticsRoutes = require('./analytics');
const chatRoutes = require('./chat');

// Mount routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/jobs', jobRoutes);
router.use('/events', eventRoutes);
router.use('/posts', postRoutes);
router.use('/donations', donationRoutes);
router.use('/profiles', profileRoutes);
router.use('/admin', adminRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/chat', chatRoutes);

// API health check
router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'KL Alumni Platform API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

module.exports = router;
