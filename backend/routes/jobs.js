const express = require('express');
const mysql = require('mysql2/promise');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { validateJob } = require('../middleware/validation');

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '@Sinu8541',
  database: process.env.DB_NAME || 'kl_alumni_db'
};

// Get all jobs - PUBLIC
router.get('/', async (req, res) => {
  let connection;
  try {
    const { type, location, remote, limit = 50, offset = 0 } = req.query;
    
    connection = await mysql.createConnection(dbConfig);
    
    let query = `
      SELECT j.*, u.first_name, u.last_name,
        (SELECT COUNT(*) FROM job_applications WHERE job_id = j.id) as application_count
      FROM jobs j
      LEFT JOIN users u ON j.posted_by = u.id
      WHERE j.status = 'active'
    `;
    
    const params = [];
    
    if (type) {
      query += ` AND j.job_type = ?`;
      params.push(type);
    }
    
    if (location) {
      query += ` AND j.location LIKE ?`;
      params.push(`%${location}%`);
    }
    
    if (remote) {
      query += ` AND j.is_remote = ?`;
      params.push(remote === 'true' ? 1 : 0);
    }
    
    query += ` ORDER BY j.created_at DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));
    
    const [jobs] = await connection.execute(query, params);
    
    res.json({ jobs, total: jobs.length });
    
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  } finally {
    if (connection) await connection.end();
  }
});

// Get job by ID - PUBLIC
router.get('/:id', async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    
    connection = await mysql.createConnection(dbConfig);
    
    const [jobs] = await connection.execute(
      `SELECT j.*, u.first_name, u.last_name, u.email,
        (SELECT COUNT(*) FROM job_applications WHERE job_id = j.id) as application_count
      FROM jobs j
      LEFT JOIN users u ON j.posted_by = u.id
      WHERE j.id = ?`,
      [id]
    );
    
    if (jobs.length === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    // Increment view count
    await connection.execute(
      'UPDATE jobs SET views_count = views_count + 1 WHERE id = ?',
      [id]
    );
    
    res.json({ job: jobs[0] });
    
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ error: 'Failed to fetch job' });
  } finally {
    if (connection) await connection.end();
  }
});

// Create new job - PROTECTED
router.post('/', authMiddleware, validateJob, async (req, res) => {
  let connection;
  try {
    const {
      title,
      company,
      location,
      jobType,
      description,
      requirements,
      salary,
      experience,
      skillsRequired,
      isRemote = false
    } = req.body;
    
    const postedBy = req.user.userId; // Get from authenticated user
    
    if (!title || !company || !location || !description) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    connection = await mysql.createConnection(dbConfig);
    
    const [result] = await connection.execute(
      `INSERT INTO jobs (
        title, company, location, job_type, description,
        requirements, salary_range, experience_required, skills_required,
        is_remote, posted_by, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', NOW(), NOW())`,
      [title, company, location, jobType, description, requirements, salary, experience, skillsRequired, isRemote, postedBy]
    );
    
    res.status(201).json({
      message: 'Job posted successfully',
      jobId: result.insertId
    });
    
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ error: 'Failed to create job' });
  } finally {
    if (connection) await connection.end();
  }
});

// Update job - PROTECTED (only author or admin)
router.put('/:id', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    const { title, company, location, jobType, description, status } = req.body;
    const userId = req.user.userId;
    const userRole = req.user.role;
    
    connection = await mysql.createConnection(dbConfig);
    
    // Check if user is the author or admin
    const [jobs] = await connection.execute(
      'SELECT posted_by FROM jobs WHERE id = ?',
      [id]
    );
    
    if (jobs.length === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    if (jobs[0].posted_by !== userId && userRole !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to update this job' });
    }
    
    await connection.execute(
      `UPDATE jobs 
       SET title = ?, company = ?, location = ?, job_type = ?, 
           description = ?, status = ?, updated_at = NOW()
       WHERE id = ?`,
      [title, company, location, jobType, description, status || 'active', id]
    );
    
    res.json({ message: 'Job updated successfully' });
    
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ error: 'Failed to update job' });
  } finally {
    if (connection) await connection.end();
  }
});

// Delete job - PROTECTED (only author or admin)
router.delete('/:id', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const userRole = req.user.role;
    
    connection = await mysql.createConnection(dbConfig);
    
    // Check if user is the author or admin
    const [jobs] = await connection.execute(
      'SELECT posted_by FROM jobs WHERE id = ?',
      [id]
    );
    
    if (jobs.length === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    if (jobs[0].posted_by !== userId && userRole !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this job' });
    }
    
    await connection.execute('DELETE FROM jobs WHERE id = ?', [id]);
    
    res.json({ message: 'Job deleted successfully' });
    
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ error: 'Failed to delete job' });
  } finally {
    if (connection) await connection.end();
  }
});

// Apply for job - PROTECTED
router.post('/:id/apply', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    const { coverLetter, resumeUrl } = req.body;
    const applicantId = req.user.userId;
    
    connection = await mysql.createConnection(dbConfig);
    
    // Check if job exists
    const [jobs] = await connection.execute(
      'SELECT id FROM jobs WHERE id = ? AND status = "active"',
      [id]
    );
    
    if (jobs.length === 0) {
      return res.status(404).json({ error: 'Job not found or no longer accepting applications' });
    }
    
    // Check if already applied
    const [existing] = await connection.execute(
      'SELECT id FROM job_applications WHERE job_id = ? AND applicant_id = ?',
      [id, applicantId]
    );
    
    if (existing.length > 0) {
      return res.status(400).json({ error: 'You have already applied for this job' });
    }
    
    await connection.execute(
      `INSERT INTO job_applications (job_id, applicant_id, cover_letter, resume_url, status, applied_at)
       VALUES (?, ?, ?, ?, 'pending', NOW())`,
      [id, applicantId, coverLetter, resumeUrl]
    );
    
    // Increment application count
    await connection.execute(
      'UPDATE jobs SET applications_count = applications_count + 1 WHERE id = ?',
      [id]
    );
    
    res.status(201).json({ message: 'Application submitted successfully' });
    
  } catch (error) {
    console.error('Apply job error:', error);
    res.status(500).json({ error: 'Failed to submit application' });
  } finally {
    if (connection) await connection.end();
  }
});

module.exports = router;
