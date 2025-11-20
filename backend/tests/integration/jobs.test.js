const request = require('supertest');
const app = require('../../server');

describe('Jobs API Tests', () => {
  let authToken;
  let userId;

  beforeAll(async () => {
    // Register and login to get auth token
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: `jobtest${Date.now()}@klu.edu.in`,
        password: 'password123',
        firstName: 'Job',
        lastName: 'Test',
        role: 'alumni'
      });

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: registerResponse.body.email || `jobtest${Date.now()}@klu.edu.in`,
        password: 'password123'
      });

    authToken = loginResponse.body.token;
    userId = loginResponse.body.user.id;
  });

  describe('GET /api/jobs', () => {
    it('should get all jobs', async () => {
      const response = await request(app)
        .get('/api/jobs');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('jobs');
      expect(Array.isArray(response.body.jobs)).toBe(true);
    });

    it('should filter jobs by location', async () => {
      const response = await request(app)
        .get('/api/jobs?location=Bangalore');
      
      expect(response.status).toBe(200);
    });
  });

  describe('POST /api/jobs', () => {
    it('should create a new job with authentication', async () => {
      const response = await request(app)
        .post('/api/jobs')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Test Job',
          company: 'Test Company',
          location: 'Bangalore',
          jobType: 'Full-time',
          description: 'Test job description with at least 50 characters to pass validation',
          salary: '10-15 LPA'
        });
      
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('jobId');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .post('/api/jobs')
        .send({
          title: 'Test Job',
          company: 'Test Company',
          location: 'Bangalore',
          description: 'Test job description'
        });
      
      expect(response.status).toBe(401);
    });
  });
});
