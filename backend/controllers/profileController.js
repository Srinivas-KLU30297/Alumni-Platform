const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '@Sinu8541',
  database: process.env.DB_NAME || 'kl_alumni_db'
};

exports.getProfile = async (req, res) => {
  let connection;
  try {
    const { userId } = req.params;
    
    connection = await mysql.createConnection(dbConfig);
    
    const [users] = await connection.execute(
      `SELECT 
        u.id, u.email, u.first_name, u.last_name, u.role, u.created_at,
        ap.*
      FROM users u
      LEFT JOIN alumni_profiles ap ON u.id = ap.user_id
      WHERE u.id = ? AND u.is_active = 1`,
      [userId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ profile: users[0] });
    
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  } finally {
    if (connection) await connection.end();
  }
};

exports.updateProfile = async (req, res) => {
  let connection;
  try {
    const { userId } = req.params;
    const { 
      firstName, 
      lastName, 
      phone, 
      bio, 
      currentCompany, 
      currentPosition,
      location,
      linkedin,
      github
    } = req.body;
    
    connection = await mysql.createConnection(dbConfig);
    
    // Update users table
    await connection.execute(
      `UPDATE users 
       SET first_name = ?, last_name = ?, updated_at = NOW()
       WHERE id = ?`,
      [firstName, lastName, userId]
    );
    
    // Update or insert alumni profile
    const [existingProfile] = await connection.execute(
      'SELECT id FROM alumni_profiles WHERE user_id = ?',
      [userId]
    );
    
    if (existingProfile.length > 0) {
      await connection.execute(
        `UPDATE alumni_profiles 
         SET phone = ?, bio = ?, current_company = ?, current_position = ?,
             location_city = ?, linkedin_url = ?, github_url = ?, updated_at = NOW()
         WHERE user_id = ?`,
        [phone, bio, currentCompany, currentPosition, location, linkedin, github, userId]
      );
    } else {
      await connection.execute(
        `INSERT INTO alumni_profiles 
         (user_id, phone, bio, current_company, current_position, location_city, linkedin_url, github_url, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [userId, phone, bio, currentCompany, currentPosition, location, linkedin, github]
      );
    }
    
    res.json({ message: 'Profile updated successfully' });
    
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  } finally {
    if (connection) await connection.end();
  }
};
