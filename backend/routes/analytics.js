const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { authMiddleware } = require('../middleware/auth');

// All routes require authentication
router.use(authMiddleware);

// Analytics overview
router.get('/overview', analyticsController.getOverview);

// User metrics
router.get('/users', analyticsController.getUserMetrics);

module.exports = router;
