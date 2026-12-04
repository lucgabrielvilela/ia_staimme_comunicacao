import { Router } from 'express';
import {
  classGroupCode,
  createDisciplineSchema,
  createTeacherSchema,
  updateDisciplineSchema,
  type TeacherInvite,
  type TeacherSummary,
} from '@staimme/shared';
import { generateInviteCode, hashSecret } from '../../lib/password.js';
import { parseBody } from '../../lib/validation.js';
import type { DisciplineRepository } from '../disciplines/repository.js';
import type { UserRepository } from '../users/repository.js';

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

async function newInvite() {
  const code = generateInviteCode();
  return {
    code,
    inviteCodeHash: await hashSecret(code),
    inviteExpiresAt: new Date(Date.now() + INVITE_TTL_MS),
  };
}

function inviteResponse(
  teacher: TeacherSummary,
  invite: Awaited<ReturnType<typeof newInvite>>,
): TeacherInvite {
  return { teacher, code: invite.code, expiresAt: invite.inviteExpiresAt.toISOString() };
}

/** Gestão da secretaria: professores e disciplinas de cada turma. */
export function createSecretaryRouter(
  users: UserRepository,
  disciplines: DisciplineRepository,
): Router {
  const router = Router();

  router.get('/teachers', async (_req, res) => {
    res.json(await users.listTeachers());
  });

  router.post('/teachers', async (req, res) => {
    const body = parseBody(createTeacherSchema, req, res);
    if (!body) return;

    if (await users.emailExists(body.email)) {
      res.status(409).json({ error: 'Já existe uma conta com este e-mail' });
      return;
    }
    const invite = await newInvite();
    const teacher = await users.createTeacher({
      ...body,
      inviteCodeHash: invite.inviteCodeHash,
      inviteExpiresAt: invite.inviteExpiresAt,
    });
    res.status(201).json(inviteResponse(teacher, invite));
  });

  /** Gera um novo código de primeiro acesso (o anterior deixa de valer). */
  router.post('/teachers/:id/invite', async (req, res) => {
    const teacher = await users.findTeacher(req.params.id);
    if (!teacher) {
      res.status(404).json({ error: 'Professor não encontrado' });
      return;
    }
    if (teacher.active) {
      res.status(409).json({ error: 'Este professor já criou a senha' });
      return;
    }
    const invite = await newInvite();
    await users.setInvite(teacher.id, invite.inviteCodeHash, invite.inviteExpiresAt);
    res.json(inviteResponse(teacher, invite));
  });

  router.get('/disciplines', async (_req, res) => {
    res.json(await disciplines.list());
  });

  router.post('/disciplines', async (req, res) => {
    const body = parseBody(createDisciplineSchema, req, res);
    if (!body) return;

    if (!(await users.findTeacher(body.teacherId))) {
      res.status(400).json({
        error: 'Professor não encontrado',
        fields: { teacherId: 'Professor não encontrado' },
      });
      return;
    }
    const classGroup = classGroupCode(body.course, body.period);
    if (await disciplines.exists(body.name, classGroup)) {
      res.status(409).json({ error: `A turma ${classGroup} já tem a disciplina ${body.name}` });
      return;
    }
    res.status(201).json(await disciplines.create({ ...body, classGroup }));
  });

  router.patch('/disciplines/:id', async (req, res) => {
    const body = parseBody(updateDisciplineSchema, req, res);
    if (!body) return;

    if (!(await disciplines.findById(req.params.id))) {
      res.status(404).json({ error: 'Disciplina não encontrada' });
      return;
    }
    if (!(await users.findTeacher(body.teacherId))) {
      res.status(400).json({ error: 'Professor não encontrado' });
      return;
    }
    res.json(await disciplines.updateTeacher(req.params.id, body.teacherId));
  });

  router.delete('/disciplines/:id', async (req, res) => {
    if (!(await disciplines.findById(req.params.id))) {
      res.status(404).json({ error: 'Disciplina não encontrada' });
      return;
    }
    if (await disciplines.hasConversations(req.params.id)) {
      res.status(409).json({ error: 'A disciplina já tem chamados e não pode ser removida' });
      return;
    }
    await disciplines.delete(req.params.id);
    res.status(204).end();
  });

  return router;
}
