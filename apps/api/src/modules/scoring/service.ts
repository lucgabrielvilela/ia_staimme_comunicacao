import {
  bonusForScore,
  computeMonthlyScore,
  monthRange,
  responseHours,
  type MyScore,
  type TeacherScore,
} from '@staimme/shared';
import type { PrismaClient } from '../../lib/prisma.js';

/** Chamados encerrados no mês, com o que entra no score. */
async function closedInMonth(prisma: PrismaClient, month: string, teacherId?: string) {
  const { start, end } = monthRange(month);
  return prisma.conversation.findMany({
    where: {
      status: 'closed',
      closedAt: { gte: start, lt: end },
      ...(teacherId ? { teacherId } : {}),
    },
    include: {
      evaluation: true,
      feedback: true,
      discipline: { select: { name: true } },
    },
    orderBy: { closedAt: 'desc' },
  });
}

type Row = Awaited<ReturnType<typeof closedInMonth>>[number];

const toInput = (r: Row) => ({
  aiScore: r.evaluation?.status === 'done' ? r.evaluation.aiScore : null,
  responseHours: responseHours(r.createdAt, r.firstResponseAt),
  rating: r.feedback?.rating ?? null,
});

export async function myScore(
  prisma: PrismaClient,
  teacherId: string,
  month: string,
): Promise<MyScore> {
  const rows = await closedInMonth(prisma, month, teacherId);
  const breakdown = computeMonthlyScore(rows.map(toInput));
  const tier = bonusForScore(breakdown.score);
  const proposal = await prisma.bonusProposal.findUnique({
    where: { teacherId_month: { teacherId, month } },
  });

  return {
    ...breakdown,
    month,
    tier: tier.label,
    amountCents: tier.amountCents,
    proposalStatus: proposal?.status ?? null,
    items: rows.map((r) => ({
      conversationId: r.id,
      suggestedTopic: r.suggestedTopic,
      discipline: r.discipline.name,
      closedAt: r.closedAt!.toISOString(),
      ...toInput(r),
      rationale: r.evaluation?.rationale ?? null,
    })),
  };
}

export async function teacherScores(prisma: PrismaClient, month: string): Promise<TeacherScore[]> {
  const [teachers, rows, proposals] = await Promise.all([
    prisma.user.findMany({
      where: { role: 'teacher' },
      select: { id: true, name: true, email: true },
    }),
    closedInMonth(prisma, month),
    prisma.bonusProposal.findMany({ where: { month } }),
  ]);

  return teachers
    .map((teacher) => {
      const breakdown = computeMonthlyScore(
        rows.filter((r) => r.teacherId === teacher.id).map(toInput),
      );
      const tier = bonusForScore(breakdown.score);
      const proposal = proposals.find((p) => p.teacherId === teacher.id);
      return {
        ...breakdown,
        teacher,
        tier: tier.label,
        amountCents: tier.amountCents,
        proposal: proposal ? { status: proposal.status, comment: proposal.reviewComment } : null,
      };
    })
    .sort((a, b) => b.score - a.score);
}

const csvCell = (v: string | number) => {
  const s = String(v);
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Lote para a folha de pagamento (separador ; para abrir direto no Excel em pt-BR). */
export function toCsv(month: string, scores: TeacherScore[]): string {
  const header = [
    'mes',
    'professor',
    'email',
    'atendimentos',
    'nota_ia',
    'pontualidade',
    'feedback',
    'score',
    'faixa',
    'bonus_reais',
    'status',
  ];
  const lines = scores.map((s) =>
    [
      month,
      s.teacher.name,
      s.teacher.email,
      s.conversations,
      s.ai,
      s.punctuality,
      s.feedback,
      s.score,
      s.tier,
      (s.amountCents / 100).toFixed(2).replace('.', ','),
      s.proposal?.status ?? 'pending',
    ]
      .map(csvCell)
      .join(';'),
  );
  return '﻿' + [header.join(';'), ...lines].join('\n');
}
