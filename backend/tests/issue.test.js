/**
 * Issue API Tests
 */

const request = require('supertest');
const app = require('../server');
const { pool } = require('../config/database');
const path = require('path');
const fs = require('fs');

describe('Issue API', () => {
  let authToken;
  let userId;

  beforeAll(async () => {
    // Register and login a test user
    const userData = {
      name: 'Issue Test User',
      email: `issuetest${Date.now()}@example.com`,
      password: 'password123',
    };

    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send(userData);

    authToken = registerResponse.body.token;
    userId = registerResponse.body.user.id;
  });

  afterAll(async () => {
    await pool.end();
  });

  describe('POST /api/issues', () => {
    it('should create an issue with valid data', async () => {
      const issueData = {
        title: 'Test Issue',
        description: 'This is a test issue description',
        location: 'Test Location',
        latitude: '40.7128',
        longitude: '-74.0060',
      };

      const response = await request(app)
        .post('/api/issues')
        .set('Authorization', `Bearer ${authToken}`)
        .send(issueData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.issue.title).toBe(issueData.title);
      expect(response.body.issue.status).toBe('pending');
    });

    it('should return error with missing required fields', async () => {
      const response = await request(app)
        .post('/api/issues')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Test Issue',
          // Missing description and location
        })
        .expect(400);

      expect(response.body.errors).toBeDefined();
    });

    it('should return error without authentication', async () => {
      const response = await request(app)
        .post('/api/issues')
        .send({
          title: 'Test Issue',
          description: 'Test description',
          location: 'Test location',
        })
        .expect(401);

      expect(response.body.error).toBeDefined();
    });
  });

  describe('GET /api/issues', () => {
    it('should get all issues for authenticated user', async () => {
      const response = await request(app)
        .get('/api/issues')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.issues)).toBe(true);
    });

    it('should return error without authentication', async () => {
      const response = await request(app)
        .get('/api/issues')
        .expect(401);

      expect(response.body.error).toBeDefined();
    });
  });

  describe('GET /api/issues/:id', () => {
    let issueId;

    beforeAll(async () => {
      // Create a test issue
      const issueData = {
        title: 'Test Issue for Details',
        description: 'Test description',
        location: 'Test location',
      };

      const createResponse = await request(app)
        .post('/api/issues')
        .set('Authorization', `Bearer ${authToken}`)
        .send(issueData);

      issueId = createResponse.body.issue.id;
    });

    it('should get issue by ID', async () => {
      const response = await request(app)
        .get(`/api/issues/${issueId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.issue.id).toBe(issueId);
    });

    it('should return 404 for non-existent issue', async () => {
      const response = await request(app)
        .get('/api/issues/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.error).toBeDefined();
    });
  });
});

