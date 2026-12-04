import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createFakeUserRepository, createTestApp, TEST_SECRET } from '../../test/fakes.js';
import { requireAuth, requireRole } from './middleware.js';
import { createTokenService } from './token.js';

describe('rotas de autenticação', () => {
  const { app } = createTestApp();

  it('lista os perfis de demonstração', async () => {
    const res = await request(app).get('/api/auth/demo-users');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
  });

  it('faz login e devolve token + usuário', async () => {
    const res = await request(app).post('/api/auth/login').send({ userId: 'u-aluno' });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ id: 'u-aluno', role: 'student' });
  });

  it('rejeita corpo inválido com 400', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
  });

  it('rejeita usuário inexistente com 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ userId: 'nao-existe' });
    expect(res.status).toBe(401);
  });

  it('GET /me devolve o usuário do token', async () => {
    const login = await request(app).post('/api/auth/login').send({ userId: 'u-prof' });
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`);
    expect(res.status).toBe(200);
    expect(res.body.role).toBe('teacher');
  });

  it('GET /me sem token responde 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('token', () => {
  it('rejeita token assinado com outro segredo', async () => {
    const other = createTokenService('outro-segredo-com-mais-de-32-caracteres!!');
    const token = await other.sign({ userId: 'u-aluno', role: 'student' });
    expect(await createTokenService(TEST_SECRET).verify(token)).toBeNull();
  });

  it('rejeita token malformado', async () => {
    expect(await createTokenService(TEST_SECRET).verify('abc.def.ghi')).toBeNull();
  });
});

describe('requireRole', () => {
  const tokens = createTokenService(TEST_SECRET);
  const protectedApp = express().get(
    '/secretaria-only',
    requireAuth(tokens, createFakeUserRepository()),
    requireRole('secretary'),
    (_req, res) => {
      res.json({ ok: true });
    },
  );

  it('permite o perfil autorizado', async () => {
    const token = await tokens.sign({ userId: 'u-sec', role: 'secretary' });
    const res = await request(protectedApp)
      .get('/secretaria-only')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  it('bloqueia outros perfis com 403', async () => {
    const token = await tokens.sign({ userId: 'u-aluno', role: 'student' });
    const res = await request(protectedApp)
      .get('/secretaria-only')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
});
