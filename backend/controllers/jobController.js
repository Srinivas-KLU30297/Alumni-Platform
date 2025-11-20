const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '@Sinu8541',
  database: process.env.DB_NAME || 'kl_alumni_db'
};

exports.getAllJobs = async (req, res) => {
  let connection;
  try {
    const { type, location, remote, limit = 50 } = req.query;
    
    connection = await mysql.createConnection(dbConfig);
    
    let query = `
      SELECT j.*, u.first_name, u.last_name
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
    
    query += ` ORDER BY j.created_at DESC LIMIT ?`;
    params.push(parseInt(limit));
    
    const [jobs] = await connection.execute(query, params);
    
    res.json({ jobs });
    
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  } finally {
    if (connection) await connection.end();
  }
};

exports.getJobById = async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    
    connection = await mysql.createConnection(dbConfig);
    
    const [jobs] = await connection.execute(
      `SELECT j.*, u.first_name, u.last_name,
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
};

exports.createJob = async (req, res) => {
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
      isRemote = false,
      postedBy
    } = req.body;
    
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
};

exports.updateJob = async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    const { title, company, location, jobType, description, status } = req.body;
    
    connection = await mysql.createConnection(dbConfig);
    
    await connection.execute(
      `UPDATE jobs 
       SET title = ?, company = ?, location = ?, job_type = ?, 
           description = ?, status = ?, updated_at = NOW()
       WHERE id = ?`,
      [title, company, location, jobType, description, status, id]
    );
    
    res.json({ message: 'Job updated successfully' });
    
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ error: 'Failed to update job' });
  } finally {
    if (connection) await connection.end();
  }
};

exports.deleteJob = async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    
    connection = await mysql.createConnection(dbConfig);
    
    await connection.execute('DELETE FROM jobs WHERE id = ?', [id]);
    
    res.json({ message: 'Job deleted successfully' });
    
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ error: 'Failed to delete job' });
  } finally {
    if (connection) await connection.end();
  }
};

exports.applyForJob = async (req, res) => {
  let connection;
  try {
    const { jobId } = req.params;
    const { applicantId, coverLetter, resumeUrl } = req.body;
    
    if (!applicantId) {
      return res.status(400).json({ error: 'Applicant ID is required' });
    }
    
    connection = await mysql.createConnection(dbConfig);
    
    // Check if already applied
    const [existing] = await connection.execute(
      'SELECT id FROM job_applications WHERE job_id = ? AND applicant_id = ?',
      [jobId, applicantId]
    );
    
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Already applied for this job' });
    }
    
    await connection.execute(
      `INSERT INTO job_applications (job_id, applicant_id, cover_letter, resume_url, status, applied_at)
       VALUES (?, ?, ?, ?, 'pending', NOW())`,
      [jobId, applicantId, coverLetter, resumeUrl]
    );
    
    // Increment application count
    await connection.execute(
      'UPDATE jobs SET applications_count = applications_count + 1 WHERE id = ?',
      [jobId]
    );
    
    res.status(201).json({ message: 'Application submitted successfully' });
    
  } catch (error) {
    console.error('Apply job error:', error);
    res.status(500).json({ error: 'Failed to submit application' });
  } finally {
    if (connection) await connection.end();
  }
};
