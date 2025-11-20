const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '@Sinu8541',
  database: process.env.DB_NAME || 'kl_alumni_db'
};

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);

    // Total users
    const [userCount] = await connection.execute(
      'SELECT COUNT(*) as count FROM users WHERE is_active = 1'
    );

    // Total jobs
    const [jobCount] = await connection.execute(
      'SELECT COUNT(*) as count FROM jobs WHERE status = "active"'
    );

    // Total events
    const [eventCount] = await connection.execute(
      'SELECT COUNT(*) as count FROM events WHERE event_date >= CURDATE()'
    );

    // Total donations
    const [donationSum] = await connection.execute(
      'SELECT SUM(amount) as total FROM donations WHERE payment_status = "completed"'
    );

    // New registrations this month
    const [newUsers] = await connection.execute(
      `SELECT COUNT(*) as count FROM users 
       WHERE is_active = 1 AND created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)`
    );

    res.json({
      totalUsers: userCount[0].count,
      activeJobs: jobCount[0].count,
      upcomingEvents: eventCount[0].count,
      totalDonations: donationSum[0].total || 0,
      newRegistrations: newUsers[0].count
    });

  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  } finally {
    if (connection) await connection.end();
  }
};

// Get all users (with pagination)
exports.getAllUsers = async (req, res) => {
  let connection;
  try {
    const { page = 1, limit = 50, search = '', role = '' } = req.query;
    const offset = (page - 1) * limit;

    connection = await mysql.createConnection(dbConfig);

    let query = `
      SELECT 
        u.id, u.email, u.first_name, u.last_name, u.role, 
        u.is_verified, u.is_active, u.created_at, u.last_login
      FROM users u
      WHERE 1=1
    `;
    
    const params = [];

    if (search) {
      query += ` AND (u.first_name LIKE ? OR u.last_name LIKE ? OR u.email LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (role) {
      query += ` AND u.role = ?`;
      params.push(role);
    }

    query += ` ORDER BY u.created_at DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const [users] = await connection.execute(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
    const countParams = [];
    
    if (search) {
      countQuery += ` AND (first_name LIKE ? OR last_name LIKE ? OR email LIKE ?)`;
      countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    
    if (role) {
      countQuery += ` AND role = ?`;
      countParams.push(role);
    }

    const [countResult] = await connection.execute(countQuery, countParams);

    res.json({
      users,
      total: countResult[0].total,
      page: parseInt(page),
      totalPages: Math.ceil(countResult[0].total / limit)
    });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  } finally {
    if (connection) await connection.end();
  }
};

// Update user status
exports.updateUserStatus = async (req, res) => {
  let connection;
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    connection = await mysql.createConnection(dbConfig);

    await connection.execute(
      'UPDATE users SET is_active = ?, updated_at = NOW() WHERE id = ?',
      [isActive, userId]
    );

    res.json({ message: 'User status updated successfully' });

  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ error: 'Failed to update user status' });
  } finally {
    if (connection) await connection.end();
  }
};

// Delete user
exports.deleteUser = async (req, res) => {
  let connection;
  try {
    const { userId } = req.params;

    connection = await mysql.createConnection(dbConfig);

    await connection.execute('DELETE FROM users WHERE id = ?', [userId]);

    res.json({ message: 'User deleted successfully' });

  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  } finally {
    if (connection) await connection.end();
  }
};

// Get analytics data
exports.getAnalytics = async (req, res) => {
  let connection;
  try {
    const { period = '30' } = req.query; // days

    connection = await mysql.createConnection(dbConfig);

    // User growth
    const [userGrowth] = await connection.execute(
      `SELECT DATE(created_at) as date, COUNT(*) as count
       FROM users
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
       GROUP BY DATE(created_at)
       ORDER BY date ASC`,
      [parseInt(period)]
    );

    // Job postings
    const [jobStats] = await connection.execute(
      `SELECT DATE(created_at) as date, COUNT(*) as count
       FROM jobs
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
       GROUP BY DATE(created_at)
       ORDER BY date ASC`,
      [parseInt(period)]
    );

    // Event registrations
    const [eventStats] = await connection.execute(
      `SELECT DATE(registered_at) as date, COUNT(*) as count
       FROM event_registrations
       WHERE registered_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
       GROUP BY DATE(registered_at)
       ORDER BY date ASC`,
      [parseInt(period)]
    );

    res.json({
      userGrowth,
      jobStats,
      eventStats
    });

  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  } finally {
    if (connection) await connection.end();
  }
};
