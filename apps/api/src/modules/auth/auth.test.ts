import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { hashSecret } from '../../lib/password.js';
import { createFakeUserRepository, createTestApp, TEST_SECRET } from '../../test/fakes.js';
import { requireAuth, requireRole } from './middleware.js';
import { createTokenService } from './token.js';

const newStudent = {
  name: 'Lucas Vilela',
  email: 'lucas.vilela@x.br',
  password: 'senha-forte',
  course: 'CienciaComputacao',
  period: 6,
};

describe('acesso de demonstração', () => {
  it('lista só os perfis de demonstração', async () => {
    const { app, users } = createTestApp();
    await request(app).post('/api/auth/register').send(newStudent);
    const res = await request(app).get('/api/auth/demo-users');
    expect(res.body).toHaveLength(3);
    expect(users.users).toHaveLength(4);
  });

  it('entra como perfil de demonstração', async () => {
    const { app } = createTestApp();
    const res = await request(app).post('/api/auth/demo-login').send({ userId: 'u-aluno' });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ id: 'u-aluno', role: 'student' });
  });

  it('não permite entrar sem senha em uma conta real', async () => {
    const { app } = createTestApp();
    const created = await request(app).post('/api/auth/register').send(newStudent);
    const res = await request(app)
      .post('/api/auth/demo-login')
      .send({ userId: created.body.user.id });
    expect(res.status).toBe(401);
  });
});

describe('cadastro e login do aluno', () => {
  it('cadastra o aluno, devolve a sessão e não expõe a senha', async () => {
    const { app } = createTestApp();
    const res = await request(app).post('/api/auth/register').send(newStudent);
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      role: 'student',
      course: 'CienciaComputacao',
      period: 6,
    });
    expect(JSON.stringify(res.body)).not.toContain('senha-forte');
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('rejeita e-mail repetido com 409', async () => {
    const { app } = createTestApp();
    await request(app).post('/api/auth/register').send(newStudent);
    const res = await request(app).post('/api/auth/register').send(newStudent);
    expect(res.status).toBe(409);
  });

  it('rejeita dados inválidos com 400 e erros por campo', async () => {
    const { app } = createTestApp();
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...newStudent, period: 9 });
    expect(res.status).toBe(400);
    expect(res.body.fields.period).toBe('Período inválido para o curso');
  });

  it('entra com e-mail e senha', async () => {
    const { app } = createTestApp();
    await request(app).post('/api/auth/register').send(newStudent);
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'LUCAS.VILELA@x.br', password: 'senha-forte' });
    expect(res.status).toBe(200);
    expect(res.body.user.name).toBe('Lucas Vilela');
  });

  it('senha errada e e-mail inexistente dão a mesma resposta', async () => {
    const { app } = createTestApp();
    await request(app).post('/api/auth/register').send(newStudent);
    const wrong = await request(app)
      .post('/api/auth/login')
      .send({ email: newStudent.email, password: 'errada-123' });
    const missing = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ninguem@x.br', password: 'errada-123' });
    expect(wrong.status).toBe(401);
    expect(missing.body).toEqual(wrong.body);
  });

  it('perfil de demonstração não entra por senha', async () => {
    const { app } = createTestApp();
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'lucas@x.br', password: 'x' });
    expect(res.status).toBe(401);
  });
});

describe('primeiro acesso do professor', () => {
  async function invitedTeacher(expiresInMs = 60_000) {
    const ctx = createTestApp();
    const teacher = await ctx.users.createTeacher({
      name: 'Prof. Novo',
      email: 'novo@x.br',
      inviteCodeHash: await hashSecret('ABCD2345'),
      inviteExpiresAt: new Date(Date.now() + expiresInMs),
    });
    return { ...ctx, teacher };
  }

  it('ativa a conta com o código e depois entra com a senha', async () => {
    const { app } = await invitedTeacher();
    const activate = await request(app)
      .post('/api/auth/activate')
      .send({ email: 'novo@x.br', code: 'abcd2345', password: 'minha-senha' });
    expect(activate.status).toBe(200);
    expect(activate.body.user.role).toBe('teacher');

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'novo@x.br', password: 'minha-senha' });
    expect(login.status).toBe(200);
  });

  it('o código só pode ser usado uma vez', async () => {
    const { app } = await invitedTeacher();
    const body = { email: 'novo@x.br', code: 'ABCD2345', password: 'minha-senha' };
    await request(app).post('/api/auth/activate').send(body);
    const again = await request(app).post('/api/auth/activate').send(body);
    expect(again.status).toBe(401);
  });

  it('rejeita código errado ou expirado', async () => {
    const wrong = await invitedTeacher();
    const res1 = await request(wrong.app)
      .post('/api/auth/activate')
      .send({ email: 'novo@x.br', code: 'ZZZZ9999', password: 'minha-senha' });
    expect(res1.status).toBe(401);

    const expired = await invitedTeacher(-1000);
    const res2 = await request(expired.app)
      .post('/api/auth/activate')
      .send({ email: 'novo@x.br', code: 'ABCD2345', password: 'minha-senha' });
    expect(res2.status).toBe(401);
  });
});

describe('sessão', () => {
  it('GET /me devolve o usuário do token', async () => {
    const { app } = createTestApp();
    const login = await request(app).post('/api/auth/demo-login').send({ userId: 'u-prof' });
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`);
    expect(res.status).toBe(200);
    expect(res.body.role).toBe('teacher');
  });

  it('GET /me sem token responde 401', async () => {
    const { app } = createTestApp();
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
  });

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
