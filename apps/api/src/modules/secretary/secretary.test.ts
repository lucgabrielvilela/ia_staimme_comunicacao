import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authHeader, createTestApp } from '../../test/fakes.js';

async function setup(options?: Parameters<typeof createTestApp>[0]) {
  const ctx = createTestApp(options);
  const auth = await authHeader(ctx.tokens, 'u-sec', 'secretary');
  return { ...ctx, auth };
}

describe('acesso à área da secretaria', () => {
  it('bloqueia alunos e professores', async () => {
    const { app, tokens } = createTestApp();
    for (const [id, role] of [
      ['u-aluno', 'student'],
      ['u-prof', 'teacher'],
    ] as const) {
      const res = await request(app)
        .get('/api/secretaria/teachers')
        .set('Authorization', await authHeader(tokens, id, role));
      expect(res.status).toBe(403);
    }
  });
});

describe('professores', () => {
  it('cadastra o professor e devolve o código de primeiro acesso', async () => {
    const { app, auth } = await setup();
    const res = await request(app)
      .post('/api/secretaria/teachers')
      .set('Authorization', auth)
      .send({ name: 'Prof. Carlos Lima', email: 'carlos@x.br' });

    expect(res.status).toBe(201);
    expect(res.body.code).toMatch(/^[A-Z2-9]{8}$/);
    expect(res.body.teacher).toMatchObject({ name: 'Prof. Carlos Lima', active: false });

    const activate = await request(app)
      .post('/api/auth/activate')
      .send({ email: 'carlos@x.br', code: res.body.code, password: 'senha-do-carlos' });
    expect(activate.status).toBe(200);
  });

  it('rejeita e-mail já usado', async () => {
    const { app, auth } = await setup();
    const res = await request(app)
      .post('/api/secretaria/teachers')
      .set('Authorization', auth)
      .send({ name: 'Outra Ana', email: 'ana@x.br' });
    expect(res.status).toBe(409);
  });

  it('gera novo código e invalida o anterior', async () => {
    const { app, auth } = await setup();
    const created = await request(app)
      .post('/api/secretaria/teachers')
      .set('Authorization', auth)
      .send({ name: 'Prof. Carlos Lima', email: 'carlos@x.br' });
    const renewed = await request(app)
      .post(`/api/secretaria/teachers/${created.body.teacher.id}/invite`)
      .set('Authorization', auth);
    expect(renewed.status).toBe(200);

    const old = await request(app)
      .post('/api/auth/activate')
      .send({ email: 'carlos@x.br', code: created.body.code, password: 'senha-do-carlos' });
    expect(old.status).toBe(401);
  });

  it('lista os professores com a quantidade de disciplinas', async () => {
    const { app, auth } = await setup();
    const res = await request(app).get('/api/secretaria/teachers').set('Authorization', auth);
    expect(res.body).toEqual([
      expect.objectContaining({ id: 'u-prof', active: true, disciplineCount: 2 }),
    ]);
  });
});

describe('disciplinas', () => {
  it('cria disciplina gerando o código da turma', async () => {
    const { app, auth } = await setup();
    const res = await request(app)
      .post('/api/secretaria/disciplines')
      .set('Authorization', auth)
      .send({
        name: 'Inteligência Artificial',
        course: 'CienciaComputacao',
        period: 6,
        teacherId: 'u-prof',
      });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ classGroup: 'CC-6', teacher: { id: 'u-prof' } });
  });

  it('rejeita disciplina repetida na mesma turma', async () => {
    const { app, auth } = await setup();
    const res = await request(app)
      .post('/api/secretaria/disciplines')
      .set('Authorization', auth)
      .send({
        name: 'Banco de Dados',
        course: 'CienciaComputacao',
        period: 3,
        teacherId: 'u-prof',
      });
    expect(res.status).toBe(409);
  });

  it('não aceita aluno como professor da disciplina', async () => {
    const { app, auth } = await setup();
    const res = await request(app)
      .post('/api/secretaria/disciplines')
      .set('Authorization', auth)
      .send({ name: 'Ética', course: 'CienciaComputacao', period: 2, teacherId: 'u-aluno' });
    expect(res.status).toBe(400);
  });

  it('troca o professor da disciplina', async () => {
    const { app, auth, users } = await setup();
    const novo = await users.createTeacher({
      name: 'Prof. Bruno',
      email: 'bruno@x.br',
      inviteCodeHash: 'x',
      inviteExpiresAt: new Date(),
    });
    const res = await request(app)
      .patch('/api/secretaria/disciplines/d-bd')
      .set('Authorization', auth)
      .send({ teacherId: novo.id });
    expect(res.status).toBe(200);
    expect(res.body.teacher.name).toBe('Prof. Bruno');
  });

  it('remove disciplina sem chamados e protege as que já têm', async () => {
    const { app, auth } = await setup({ disciplinesWithConversations: ['d-bd'] });
    const blocked = await request(app)
      .delete('/api/secretaria/disciplines/d-bd')
      .set('Authorization', auth);
    expect(blocked.status).toBe(409);
    const removed = await request(app)
      .delete('/api/secretaria/disciplines/d-redes')
      .set('Authorization', auth);
    expect(removed.status).toBe(204);
  });
});

describe('minhas disciplinas', () => {
  it('o aluno vê as disciplinas da própria turma', async () => {
    const { app, tokens } = createTestApp();
    const res = await request(app)
      .get('/api/me/disciplines')
      .set('Authorization', await authHeader(tokens, 'u-aluno', 'student'));
    expect(res.body.map((d: { classGroup: string }) => d.classGroup)).toEqual(['CC-3']);
  });

  it('o professor vê as disciplinas que leciona', async () => {
    const { app, tokens } = createTestApp();
    const res = await request(app)
      .get('/api/me/disciplines')
      .set('Authorization', await authHeader(tokens, 'u-prof', 'teacher'));
    expect(res.body).toHaveLength(2);
  });
});
