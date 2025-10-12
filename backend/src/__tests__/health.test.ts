import request from 'supertest';
import app from '../../src/index';

describe('Health endpoints smoke', () => {
  it('GET /api/health should return 200 and healthy', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toBeTruthy();
  });
});

