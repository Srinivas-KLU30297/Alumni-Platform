const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '@Sinu8541',
  database: process.env.DB_NAME || 'kl_alumni_db'
};

exports.getOverview = async (req, res) => {
  let connection;
  try {
    const { startDate, endDate } = req.query;

    connection = await mysql.createConnection(dbConfig);

    // Active users
    const [activeUsers] = await connection.execute(
      `SELECT COUNT(DISTINCT user_id) as count FROM (
        SELECT posted_by as user_id FROM jobs WHERE created_at BETWEEN ? AND ?
        UNION
        SELECT author_id as user_id FROM posts WHERE created_at BETWEEN ? AND ?
        UNION
        SELECT user_id FROM event_registrations WHERE registered_at BETWEEN ? AND ?
      ) as active_users`,
      [startDate, endDate, startDate, endDate, startDate, endDate]
    );

    // Engagement metrics
    const [engagement] = await connection.execute(
      `SELECT 
        (SELECT COUNT(*) FROM posts WHERE created_at BETWEEN ? AND ?) as posts,
        (SELECT COUNT(*) FROM post_comments WHERE created_at BETWEEN ? AND ?) as comments,
        (SELECT COUNT(*) FROM post_likes WHERE created_at BETWEEN ? AND ?) as likes,
        (SELECT COUNT(*) FROM connections WHERE created_at BETWEEN ? AND ?) as connections`,
      [startDate, endDate, startDate, endDate, startDate, endDate, startDate, endDate]
    );

    res.json({
      activeUsers: activeUsers[0].count,
      engagement: engagement[0]
    });

  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  } finally {
    if (connection) await connection.end();
  }
};

exports.getUserMetrics = async (req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);

    const [metrics] = await connection.execute(
      `SELECT 
        role,
        COUNT(*) as count,
        SUM(CASE WHEN is_verified = 1 THEN 1 ELSE 0 END) as verified,
        SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) as active
      FROM users
      GROUP BY role`
    );

    res.json({ metrics });

  } catch (error) {
    console.error('User metrics error:', error);
    res.status(500).json({ error: 'Failed to fetch user metrics' });
  } finally {
    if (connection) await connection.end();
  }
};
