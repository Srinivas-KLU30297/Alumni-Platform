const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { authMiddleware } = require('../middleware/auth');
const { validateEvent } = require('../middleware/validation');

// Public routes
router.get('/', eventController.getAllEvents);
router.get('/:id', eventController.getEventById);

// Protected routes (require authentication)
router.post('/', authMiddleware, validateEvent, eventController.createEvent);
router.put('/:id', authMiddleware, validateEvent, eventController.updateEvent);
router.delete('/:id', authMiddleware, eventController.deleteEvent);

// Event registration
router.post('/:eventId/register', authMiddleware, eventController.registerForEvent);

// Cancel registration
router.delete('/:eventId/register', authMiddleware, async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.userId;
    
    const mysql = require('mysql2/promise');
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '@Sinu8541',
      database: process.env.DB_NAME || 'kl_alumni_db'
    });
    
    await connection.execute(
      'DELETE FROM event_registrations WHERE event_id = ? AND user_id = ?',
      [eventId, userId]
    );
    
    await connection.end();
    
    res.json({ message: 'Registration cancelled successfully' });
  } catch (error) {
    console.error('Cancel registration error:', error);
    res.status(500).json({ error: 'Failed to cancel registration' });
  }
});

module.exports = router;
