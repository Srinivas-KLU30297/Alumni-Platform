const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');
const { authMiddleware } = require('../middleware/auth');
const { profileUpload } = require('../middleware/upload');

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '@Sinu8541',
  database: process.env.DB_NAME || 'kl_alumni_db'
};

// Get profile by user ID - PUBLIC
router.get('/:userId', async (req, res) => {
  let connection;
  try {
    const { userId } = req.params;
    
    connection = await mysql.createConnection(dbConfig);
    
    const [users] = await connection.execute(
      `SELECT 
        u.id, u.email, u.first_name, u.last_name, u.role, u.created_at, u.is_verified,
        ap.phone, ap.bio, ap.current_company, ap.current_position,
        ap.location_city, ap.location_country, ap.linkedin_url, ap.github_url,
        ap.batch_year, ap.department, ap.degree, ap.skills, ap.profile_picture,
        (SELECT COUNT(*) FROM connections WHERE (user_id = u.id OR connected_user_id = u.id) AND status = 'accepted') as connection_count,
        (SELECT COUNT(*) FROM posts WHERE author_id = u.id) as post_count
      FROM users u
      LEFT JOIN alumni_profiles ap ON u.id = ap.user_id
      WHERE u.id = ? AND u.is_active = 1`,
      [userId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Get recent posts
    const [recentPosts] = await connection.execute(
      `SELECT id, content, created_at, 
        (SELECT COUNT(*) FROM post_likes WHERE post_id = id) as like_count,
        (SELECT COUNT(*) FROM post_comments WHERE post_id = id) as comment_count
      FROM posts 
      WHERE author_id = ?
      ORDER BY created_at DESC
      LIMIT 5`,
      [userId]
    );
    
    // Get work experience (if table exists)
    const [workExperience] = await connection.execute(
      `SELECT * FROM work_experience WHERE user_id = ? ORDER BY start_date DESC`,
      [userId]
    ).catch(() => [[]]);
    
    // Get education (if table exists)
    const [education] = await connection.execute(
      `SELECT * FROM education WHERE user_id = ? ORDER BY start_year DESC`,
      [userId]
    ).catch(() => [[]]);
    
    res.json({ 
      profile: users[0],
      recentPosts,
      workExperience,
      education
    });
    
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  } finally {
    if (connection) await connection.end();
  }
});

// Update profile - PROTECTED (only owner)
router.put('/:userId', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { userId } = req.params;
    const authenticatedUserId = req.user.userId;
    
    // Check if user is updating their own profile
    if (parseInt(userId) !== authenticatedUserId) {
      return res.status(403).json({ error: 'You can only update your own profile' });
    }
    
    const { 
      firstName, 
      lastName, 
      phone, 
      bio, 
      currentCompany, 
      currentPosition,
      locationCity,
      locationCountry,
      linkedin,
      github,
      batchYear,
      department,
      degree,
      skills
    } = req.body;
    
    connection = await mysql.createConnection(dbConfig);
    
    // Update users table
    await connection.execute(
      `UPDATE users 
       SET first_name = ?, last_name = ?, updated_at = NOW()
       WHERE id = ?`,
      [firstName, lastName, userId]
    );
    
    // Check if alumni profile exists
    const [existingProfile] = await connection.execute(
      'SELECT id FROM alumni_profiles WHERE user_id = ?',
      [userId]
    );
    
    if (existingProfile.length > 0) {
      // Update existing profile
      await connection.execute(
        `UPDATE alumni_profiles 
         SET phone = ?, bio = ?, current_company = ?, current_position = ?,
             location_city = ?, location_country = ?, linkedin_url = ?, github_url = ?,
             batch_year = ?, department = ?, degree = ?, skills = ?, updated_at = NOW()
         WHERE user_id = ?`,
        [phone, bio, currentCompany, currentPosition, locationCity, locationCountry, 
         linkedin, github, batchYear, department, degree, skills, userId]
      );
    } else {
      // Create new profile
      await connection.execute(
        `INSERT INTO alumni_profiles 
         (user_id, phone, bio, current_company, current_position, location_city, 
          location_country, linkedin_url, github_url, batch_year, department, 
          degree, skills, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [userId, phone, bio, currentCompany, currentPosition, locationCity, 
         locationCountry, linkedin, github, batchYear, department, degree, skills]
      );
    }
    
    res.json({ message: 'Profile updated successfully' });
    
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  } finally {
    if (connection) await connection.end();
  }
});

// Upload profile picture - PROTECTED
router.post('/:userId/upload-picture', authMiddleware, profileUpload.single('profile'), async (req, res) => {
  let connection;
  try {
    const { userId } = req.params;
    const authenticatedUserId = req.user.userId;
    
    if (parseInt(userId) !== authenticatedUserId) {
      return res.status(403).json({ error: 'You can only update your own profile picture' });
    }
    
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const profilePictureUrl = `/uploads/profiles/${req.file.filename}`;
    
    connection = await mysql.createConnection(dbConfig);
    
    // Update or insert profile picture
    const [existingProfile] = await connection.execute(
      'SELECT id FROM alumni_profiles WHERE user_id = ?',
      [userId]
    );
    
    if (existingProfile.length > 0) {
      await connection.execute(
        'UPDATE alumni_profiles SET profile_picture = ?, updated_at = NOW() WHERE user_id = ?',
        [profilePictureUrl, userId]
      );
    } else {
      await connection.execute(
        'INSERT INTO alumni_profiles (user_id, profile_picture, created_at, updated_at) VALUES (?, ?, NOW(), NOW())',
        [userId, profilePictureUrl]
      );
    }
    
    res.json({ 
      message: 'Profile picture uploaded successfully',
      profilePictureUrl
    });
    
  } catch (error) {
    console.error('Upload profile picture error:', error);
    res.status(500).json({ error: 'Failed to upload profile picture' });
  } finally {
    if (connection) await connection.end();
  }
});

// Add work experience - PROTECTED
router.post('/:userId/work-experience', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { userId } = req.params;
    const authenticatedUserId = req.user.userId;
    
    if (parseInt(userId) !== authenticatedUserId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const { company, position, startDate, endDate, description, isCurrent } = req.body;
    
    connection = await mysql.createConnection(dbConfig);
    
    // Create work_experience table if it doesn't exist
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS work_experience (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        company VARCHAR(255) NOT NULL,
        position VARCHAR(255) NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE,
        description TEXT,
        is_current BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    
    await connection.execute(
      `INSERT INTO work_experience (user_id, company, position, start_date, end_date, description, is_current)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, company, position, startDate, endDate || null, description, isCurrent]
    );
    
    res.status(201).json({ message: 'Work experience added successfully' });
    
  } catch (error) {
    console.error('Add work experience error:', error);
    res.status(500).json({ error: 'Failed to add work experience' });
  } finally {
    if (connection) await connection.end();
  }
});

// Add education - PROTECTED
router.post('/:userId/education', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { userId } = req.params;
    const authenticatedUserId = req.user.userId;
    
    if (parseInt(userId) !== authenticatedUserId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const { institution, degree, fieldOfStudy, startYear, endYear, grade } = req.body;
    
    connection = await mysql.createConnection(dbConfig);
    
    // Create education table if it doesn't exist
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS education (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        institution VARCHAR(255) NOT NULL,
        degree VARCHAR(255) NOT NULL,
        field_of_study VARCHAR(255),
        start_year INT NOT NULL,
        end_year INT,
        grade VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    
    await connection.execute(
      `INSERT INTO education (user_id, institution, degree, field_of_study, start_year, end_year, grade)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, institution, degree, fieldOfStudy, startYear, endYear || null, grade]
    );
    
    res.status(201).json({ message: 'Education added successfully' });
    
  } catch (error) {
    console.error('Add education error:', error);
    res.status(500).json({ error: 'Failed to add education' });
  } finally {
    if (connection) await connection.end();
  }
});

// Get connections for a user
router.get('/:userId/connections', async (req, res) => {
  let connection;
  try {
    const { userId } = req.params;
    
    connection = await mysql.createConnection(dbConfig);
    
    const [connections] = await connection.execute(
      `SELECT 
        u.id, u.first_name, u.last_name, u.email,
        ap.current_company, ap.current_position, ap.profile_picture
      FROM connections c
      JOIN users u ON (
        CASE 
          WHEN c.user_id = ? THEN u.id = c.connected_user_id
          ELSE u.id = c.user_id
        END
      )
      LEFT JOIN alumni_profiles ap ON u.id = ap.user_id
      WHERE (c.user_id = ? OR c.connected_user_id = ?) 
        AND c.status = 'accepted'`,
      [userId, userId, userId]
    );
    
    res.json({ connections });
    
  } catch (error) {
    console.error('Get connections error:', error);
    res.status(500).json({ error: 'Failed to fetch connections' });
  } finally {
    if (connection) await connection.end();
  }
});

// Send connection request - PROTECTED
router.post('/:userId/connect', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { userId } = req.params;
    const requesterId = req.user.userId;
    
    if (parseInt(userId) === requesterId) {
      return res.status(400).json({ error: 'Cannot connect with yourself' });
    }
    
    connection = await mysql.createConnection(dbConfig);
    
    // Create connections table if it doesn't exist
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS connections (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        connected_user_id INT NOT NULL,
        status ENUM('pending', 'accepted', 'rejected') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (connected_user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_connection (user_id, connected_user_id)
      )
    `);
    
    // Check if connection already exists
    const [existing] = await connection.execute(
      `SELECT * FROM connections 
       WHERE (user_id = ? AND connected_user_id = ?) 
          OR (user_id = ? AND connected_user_id = ?)`,
      [requesterId, userId, userId, requesterId]
    );
    
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Connection request already exists' });
    }
    
    await connection.execute(
      'INSERT INTO connections (user_id, connected_user_id, status) VALUES (?, ?, ?)',
      [requesterId, userId, 'pending']
    );
    
    res.status(201).json({ message: 'Connection request sent successfully' });
    
  } catch (error) {
    console.error('Send connection error:', error);
    res.status(500).json({ error: 'Failed to send connection request' });
  } finally {
    if (connection) await connection.end();
  }
});

module.exports = router;
