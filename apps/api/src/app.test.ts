import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createTestApp } from './test/fakes.js';

describe('API', () => {
  const { app } = createTestApp();

  it('GET /api/health responde ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('rota inexistente responde 404', async () => {
    const res = await request(app).get('/api/nao-existe');
    expect(res.status).toBe(404);
  });
});
