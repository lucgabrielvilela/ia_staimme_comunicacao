import { Router } from 'express';
import { monthKey } from '@staimme/shared';
import { z } from 'zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { parseBody } from '../../lib/validation.js';
import { myScore, teacherScores, toCsv } from './service.js';

const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
const reviewSchema = z.object({
  month: monthSchema,
  status: z.enum(['approved', 'rejected']),
  comment: z.string().trim().max(300).optional(),
});

const monthFrom = (value: unknown) => {
  const parsed = monthSchema.safeParse(value);
  return parsed.success ? parsed.data : monthKey();
};

/** Score do professor logado: GET /api/me/score?month=AAAA-MM */
export function createMyScoreRouter(prisma: PrismaClient): Router {
  const router = Router();
  router.get('/', async (req, res) => {
    res.json(await myScore(prisma, res.locals.user!.id, monthFrom(req.query.month)));
  });
  return router;
}

/** Bônus na área da secretaria: /api/secretaria/bonus */
export function createBonusRouter(prisma: PrismaClient): Router {
  const router = Router();

  router.get('/', async (req, res) => {
    res.json(await teacherScores(prisma, monthFrom(req.query.month)));
  });

  router.get('/export', async (req, res) => {
    const month = monthFrom(req.query.month);
    res
      .type('text/csv; charset=utf-8')
      .attachment(`staimme-bonus-${month}.csv`)
      .send(toCsv(month, await teacherScores(prisma, month)));
  });

  /** Aprova ou rejeita a proposta, guardando o retrato do score no momento da revisão. */
  router.post('/:teacherId', async (req, res) => {
    const body = parseBody(reviewSchema, req, res);
    if (!body) return;
    const teacherId = req.params.teacherId;
    const score = (await teacherScores(prisma, body.month)).find((s) => s.teacher.id === teacherId);
    if (!score) {
      res.status(404).json({ error: 'Professor não encontrado' });
      return;
    }
    const snapshot = {
      aiComponent: score.ai,
      punctuality: score.punctuality,
      studentFeedback: score.feedback,
      score: score.score,
      tier: score.tier,
      amountCents: score.amountCents,
      status: body.status,
      reviewerId: res.locals.user!.id,
      reviewComment: body.comment ?? null,
      reviewedAt: new Date(),
    };
    await prisma.bonusProposal.upsert({
      where: { teacherId_month: { teacherId, month: body.month } },
      create: { teacherId, month: body.month, ...snapshot },
      update: snapshot,
    });
    res.json({ ok: true });
  });

  return router;
}
