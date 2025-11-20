const request = require('supertest');
const app = require('../../server');

describe('Events API Tests', () => {
  let authToken;
  let userId;

  beforeAll(async () => {
    // Register and login to get auth token
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: `eventtest${Date.now()}@klu.edu.in`,
        password: 'password123',
        firstName: 'Event',
        lastName: 'Test',
        role: 'alumni'
      });

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: registerResponse.body.email || `eventtest${Date.now()}@klu.edu.in`,
        password: 'password123'
      });

    authToken = loginResponse.body.token;
    userId = loginResponse.body.user.id;
  });

  describe('GET /api/events', () => {
    it('should get all events', async () => {
      const response = await request(app)
        .get('/api/events');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('events');
      expect(Array.isArray(response.body.events)).toBe(true);
    });
  });

  describe('POST /api/events', () => {
    it('should create a new event with authentication', async () => {
      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Test Event',
          description: 'Test event description',
          eventDate: '2025-12-31',
          eventTime: '18:00:00',
          location: 'Test Location',
          venue: 'Test Venue',
          eventType: 'Networking',
          organizedBy: userId
        });
      
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('eventId');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .post('/api/events')
        .send({
          title: 'Test Event',
          description: 'Test event description',
          eventDate: '2025-12-31',
          location: 'Test Location'
        });
      
      expect(response.status).toBe(401);
    });
  });
});
