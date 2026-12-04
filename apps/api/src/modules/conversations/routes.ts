import { Router, type Response } from 'express';
import {
  createConversationSchema,
  feedbackSchema,
  sendMessageSchema,
  type User,
} from '@staimme/shared';
import type { PrismaClient } from '../../lib/prisma.js';
import { parseBody } from '../../lib/validation.js';
import { detailInclude, summaryInclude, toDetail, toSummary } from './mapper.js';

export interface ConversationHooks {
  /** Chamado quando o professor encerra o atendimento (dispara a avaliação de IA). */
  onClosed(conversationId: string): void;
}

export function createConversationsRouter(prisma: PrismaClient, hooks: ConversationHooks): Router {
  const router = Router();

  /** Carrega o chamado se o usuário participa dele; senão responde 404. */
  async function loadOwn(id: string, user: User, res: Response) {
    const row = await prisma.conversation.findFirst({
      where: { id, OR: [{ studentId: user.id }, { teacherId: user.id }] },
      include: detailInclude,
    });
    if (!row) res.status(404).json({ error: 'Chamado não encontrado' });
    return row;
  }

  router.get('/', async (_req, res) => {
    const user = res.locals.user!;
    if (user.role === 'secretary') {
      res.status(403).json({ error: 'Acesso negado para este perfil' });
      return;
    }
    const rows = await prisma.conversation.findMany({
      where: user.role === 'student' ? { studentId: user.id } : { teacherId: user.id },
      include: summaryInclude,
    });
    // Mais recentes primeiro, pela última mensagem trocada.
    const lastActivity = (r: (typeof rows)[number]) =>
      (r.messages[0]?.createdAt ?? r.createdAt).getTime();
    rows.sort((a, b) => lastActivity(b) - lastActivity(a));
    res.json(rows.map(toSummary));
  });

  router.post('/', async (req, res) => {
    const user = res.locals.user!;
    if (user.role !== 'student') {
      res.status(403).json({ error: 'Só alunos abrem chamados' });
      return;
    }
    const body = parseBody(createConversationSchema, req, res);
    if (!body) return;

    const discipline = await prisma.discipline.findFirst({
      where: { id: body.disciplineId, course: user.course, period: user.period },
    });
    if (!discipline) {
      res.status(400).json({ error: 'Disciplina não pertence à sua turma' });
      return;
    }

    const row = await prisma.conversation.create({
      data: {
        studentId: user.id,
        teacherId: discipline.teacherId,
        disciplineId: discipline.id,
        course: discipline.course,
        period: discipline.period,
        classGroup: discipline.classGroup,
        category: body.category,
        suggestedTopic: body.suggestedTopic,
        messages: { create: { senderId: user.id, content: body.message } },
      },
      include: detailInclude,
    });
    res.status(201).json(toDetail(row));
  });

  router.get('/:id', async (req, res) => {
    const row = await loadOwn(req.params.id, res.locals.user!, res);
    if (row) res.json(toDetail(row));
  });

  router.post('/:id/messages', async (req, res) => {
    const user = res.locals.user!;
    const body = parseBody(sendMessageSchema, req, res);
    if (!body) return;
    const row = await loadOwn(req.params.id, user, res);
    if (!row) return;
    if (row.status === 'closed') {
      res.status(409).json({ error: 'Chamado encerrado' });
      return;
    }

    // Mensagem do professor marca como respondido; nova mensagem do aluno volta para aguardando.
    const fromTeacher = user.id === row.teacherId;
    await prisma.$transaction([
      prisma.message.create({
        data: { conversationId: row.id, senderId: user.id, content: body.content },
      }),
      prisma.conversation.update({
        where: { id: row.id },
        data: {
          status: fromTeacher ? 'answered' : 'open',
          ...(fromTeacher && !row.firstResponseAt ? { firstResponseAt: new Date() } : {}),
        },
      }),
    ]);
    const updated = await prisma.conversation.findUniqueOrThrow({
      where: { id: row.id },
      include: detailInclude,
    });
    res.status(201).json(toDetail(updated));
  });

  /** Encerramento pelo professor: o único momento em que a IA é chamada. */
  router.post('/:id/close', async (req, res) => {
    const user = res.locals.user!;
    const row = await loadOwn(req.params.id, user, res);
    if (!row) return;
    if (user.id !== row.teacherId) {
      res.status(403).json({ error: 'Só o professor encerra o chamado' });
      return;
    }
    if (row.status === 'closed') {
      res.status(409).json({ error: 'Chamado já encerrado' });
      return;
    }
    if (!row.firstResponseAt) {
      res.status(409).json({ error: 'Responda o aluno antes de encerrar' });
      return;
    }

    await prisma.conversation.update({
      where: { id: row.id },
      data: { status: 'closed', closedAt: new Date(), evaluation: { create: {} } },
    });
    hooks.onClosed(row.id);
    const updated = await prisma.conversation.findUniqueOrThrow({
      where: { id: row.id },
      include: detailInclude,
    });
    res.json(toDetail(updated));
  });

  /** O professor pede uma nova tentativa quando a avaliação de IA falhou. */
  router.post('/:id/evaluation/retry', async (req, res) => {
    const user = res.locals.user!;
    const row = await loadOwn(req.params.id, user, res);
    if (!row) return;
    if (user.id !== row.teacherId) {
      res.status(403).json({ error: 'Só o professor pede uma nova avaliação' });
      return;
    }
    if (row.evaluation?.status !== 'failed') {
      res.status(409).json({ error: 'Só uma avaliação que falhou pode ser refeita' });
      return;
    }
    await prisma.evaluation.update({
      where: { conversationId: row.id },
      data: { status: 'pending', attempts: 0, lastError: null },
    });
    hooks.onClosed(row.id);
    const updated = await prisma.conversation.findUniqueOrThrow({
      where: { id: row.id },
      include: detailInclude,
    });
    res.json(toDetail(updated));
  });

  router.post('/:id/feedback', async (req, res) => {
    const user = res.locals.user!;
    const body = parseBody(feedbackSchema, req, res);
    if (!body) return;
    const row = await loadOwn(req.params.id, user, res);
    if (!row) return;
    if (user.id !== row.studentId || row.status !== 'closed') {
      res.status(409).json({ error: 'Só o aluno avalia, depois do encerramento' });
      return;
    }
    await prisma.studentFeedback.upsert({
      where: { conversationId: row.id },
      create: { conversationId: row.id, ...body },
      update: body,
    });
    const updated = await prisma.conversation.findUniqueOrThrow({
      where: { id: row.id },
      include: detailInclude,
    });
    res.json(toDetail(updated));
  });

  return router;
}
