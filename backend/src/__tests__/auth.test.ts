import request from 'supertest';
import app from '../../src/index';

describe('Auth smoke', () => {
  it('POST /api/auth/login should handle bad credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'non-exist', password: 'wrong' });
    expect([400,401]).toContain(res.status);
  });
});

