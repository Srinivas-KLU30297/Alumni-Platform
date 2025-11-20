const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '@Sinu8541',
  database: process.env.DB_NAME || 'kl_alumni_db'
};

exports.getAllEvents = async (req, res) => {
  let connection;
  try {
    const { upcoming = true, limit = 50 } = req.query;
    
    connection = await mysql.createConnection(dbConfig);
    
    let query = `
      SELECT e.*, u.first_name, u.last_name,
        (SELECT COUNT(*) FROM event_registrations WHERE event_id = e.id) as attendee_count
      FROM events e
      LEFT JOIN users u ON e.organized_by = u.id
      WHERE 1=1
    `;
    
    if (upcoming === 'true') {
      query += ` AND e.event_date >= CURDATE()`;
    }
    
    query += ` ORDER BY e.event_date ASC LIMIT ?`;
    
    const [events] = await connection.execute(query, [parseInt(limit)]);
    
    res.json({ events });
    
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  } finally {
    if (connection) await connection.end();
  }
};

exports.getEventById = async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    
    connection = await mysql.createConnection(dbConfig);
    
    const [events] = await connection.execute(
      `SELECT e.*, u.first_name, u.last_name,
        (SELECT COUNT(*) FROM event_registrations WHERE event_id = e.id) as attendee_count
      FROM events e
      LEFT JOIN users u ON e.organized_by = u.id
      WHERE e.id = ?`,
      [id]
    );
    
    if (events.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    res.json({ event: events[0] });
    
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  } finally {
    if (connection) await connection.end();
  }
};

exports.createEvent = async (req, res) => {
  let connection;
  try {
    const {
      title,
      description,
      eventDate,
      eventTime,
      location,
      venue,
      eventType,
      isVirtual = false,
      registrationFee = 0,
      organizedBy
    } = req.body;
    
    if (!title || !description || !eventDate || !location) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    connection = await mysql.createConnection(dbConfig);
    
    const [result] = await connection.execute(
      `INSERT INTO events (
        title, description, event_date, event_time, location,
        venue, event_type, is_virtual, registration_fee,
        organized_by, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'upcoming', NOW(), NOW())`,
      [title, description, eventDate, eventTime, location, venue, eventType, isVirtual, registrationFee, organizedBy]
    );
    
    res.status(201).json({
      message: 'Event created successfully',
      eventId: result.insertId
    });
    
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ error: 'Failed to create event' });
  } finally {
    if (connection) await connection.end();
  }
};

exports.registerForEvent = async (req, res) => {
  let connection;
  try {
    const { eventId } = req.params;
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    
    connection = await mysql.createConnection(dbConfig);
    
    // Check if already registered
    const [existing] = await connection.execute(
      'SELECT id FROM event_registrations WHERE event_id = ? AND user_id = ?',
      [eventId, userId]
    );
    
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Already registered for this event' });
    }
    
    await connection.execute(
      `INSERT INTO event_registrations (event_id, user_id, registration_status, payment_status, registered_at)
       VALUES (?, ?, 'registered', 'pending', NOW())`,
      [eventId, userId]
    );
    
    res.status(201).json({ message: 'Successfully registered for event' });
    
  } catch (error) {
    console.error('Register event error:', error);
    res.status(500).json({ error: 'Failed to register for event' });
  } finally {
    if (connection) await connection.end();
  }
};

exports.updateEvent = async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    const { title, description, eventDate, eventTime, location, venue, status } = req.body;
    
    connection = await mysql.createConnection(dbConfig);
    
    await connection.execute(
      `UPDATE events 
       SET title = ?, description = ?, event_date = ?, event_time = ?, 
           location = ?, venue = ?, status = ?, updated_at = NOW()
       WHERE id = ?`,
      [title, description, eventDate, eventTime, location, venue, status, id]
    );
    
    res.json({ message: 'Event updated successfully' });
    
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ error: 'Failed to update event' });
  } finally {
    if (connection) await connection.end();
  }
};

exports.deleteEvent = async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    
    connection = await mysql.createConnection(dbConfig);
    
    await connection.execute('DELETE FROM events WHERE id = ?', [id]);
    
    res.json({ message: 'Event deleted successfully' });
    
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  } finally {
    if (connection) await connection.end();
  }
};
