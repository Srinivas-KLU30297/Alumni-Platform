const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '@Sinu8541',
  database: process.env.DB_NAME || 'kl_alumni_db'
};

exports.getAllUsers = async (req, res) => {
  let connection;
  try {
    const { search, batch, department, limit = 50, offset = 0 } = req.query;
    
    connection = await mysql.createConnection(dbConfig);
    
    let query = `
      SELECT 
        u.id, u.email, u.first_name, u.last_name, u.role,
        ap.batch_year, ap.department, ap.current_company, ap.current_position,
        ap.location_city, ap.location_country, ap.skills
      FROM users u
      LEFT JOIN alumni_profiles ap ON u.id = ap.user_id
      WHERE u.is_active = 1
    `;
    
    const params = [];
    
    if (search) {
      query += ` AND (u.first_name LIKE ? OR u.last_name LIKE ? OR u.email LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    
    if (batch) {
      query += ` AND ap.batch_year = ?`;
      params.push(batch);
    }
    
    if (department) {
      query += ` AND ap.department = ?`;
      params.push(department);
    }
    
    query += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));
    
    const [users] = await connection.execute(query, params);
    
    res.json({
      users,
      total: users.length,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
    
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  } finally {
    if (connection) await connection.end();
  }
};

exports.getUserById = async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    
    connection = await mysql.createConnection(dbConfig);
    
    const [users] = await connection.execute(
      `SELECT 
        u.id, u.email, u.first_name, u.last_name, u.role, u.created_at,
        ap.*
      FROM users u
      LEFT JOIN alumni_profiles ap ON u.id = ap.user_id
      WHERE u.id = ? AND u.is_active = 1`,
      [id]
    );
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(users[0]);
    
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  } finally {
    if (connection) await connection.end();
  }
};
