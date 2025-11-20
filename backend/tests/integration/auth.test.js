const request = require('supertest');
const app = require('../../server');
const { testUsers } = require('../fixtures/testData');

describe('Authentication Tests', () => {
  
  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: `test${Date.now()}@klu.edu.in`,
          password: 'password123',
          firstName: 'Test',
          lastName: 'User',
          role: 'alumni'
        });
      
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('userId');
    });

    it('should fail with invalid email', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'invalid-email',
          password: 'password123',
          firstName: 'Test',
          lastName: 'User'
        });
      
      expect(response.status).toBe(400);
    });

    it('should fail with short password', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@klu.edu.in',
          password: '123',
          firstName: 'Test',
          lastName: 'User'
        });
      
      expect(response.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      // First register a user
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          email: `logintest${Date.now()}@klu.edu.in`,
          password: 'password123',
          firstName: 'Login',
          lastName: 'Test',
          role: 'alumni'
        });

      // Then login
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: registerResponse.body.email || `logintest${Date.now()}@klu.edu.in`,
          password: 'password123'
        });
      
      expect(loginResponse.status).toBe(200);
      expect(loginResponse.body).toHaveProperty('token');
      expect(loginResponse.body).toHaveProperty('user');
    });

    it('should fail with invalid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@klu.edu.in',
          password: 'wrongpassword'
        });
      
      expect(response.status).toBe(401);
    });
  });
});
