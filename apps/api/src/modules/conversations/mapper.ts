import type {
  ChatMessage,
  ConversationDetail,
  ConversationSummary,
  EvaluationDetail,
} from '@staimme/shared';
import type { PrismaClient } from '../../lib/prisma.js';

/** Campos carregados para listar chamados. */
export const summaryInclude = {
  discipline: { select: { id: true, name: true } },
  student: { select: { id: true, name: true } },
  teacher: { select: { id: true, name: true } },
  evaluation: true,
  feedback: true,
  messages: { orderBy: { createdAt: 'desc' }, take: 1 },
} as const;

export const detailInclude = {
  ...summaryInclude,
  messages: { orderBy: { createdAt: 'asc' } },
} as const;

type SummaryRow = NonNullable<
  Awaited<ReturnType<PrismaClient['conversation']['findFirst']>> & {
    discipline: { id: string; name: string };
    student: { id: string; name: string };
    teacher: { id: string; name: string };
    evaluation: Awaited<ReturnType<PrismaClient['evaluation']['findFirst']>>;
    feedback: Awaited<ReturnType<PrismaClient['studentFeedback']['findFirst']>>;
    messages: { id: string; senderId: string; content: string; createdAt: Date }[];
  }
>;

const iso = (d: Date | null) => (d ? d.toISOString() : null);

export function toSummary(row: SummaryRow): ConversationSummary {
  const last = row.messages.at(-1);
  return {
    id: row.id,
    discipline: row.discipline,
    course: row.course,
    period: row.period,
    classGroup: row.classGroup,
    category: row.category,
    suggestedTopic: row.suggestedTopic,
    status: row.status,
    student: row.student,
    teacher: row.teacher,
    createdAt: row.createdAt.toISOString(),
    firstResponseAt: iso(row.firstResponseAt),
    closedAt: iso(row.closedAt),
    lastMessage: last ? { content: last.content, createdAt: last.createdAt.toISOString() } : null,
    aiScore: row.evaluation?.status === 'done' ? row.evaluation.aiScore : null,
    rating: row.feedback?.rating ?? null,
  };
}

export function toDetail(row: SummaryRow): ConversationDetail {
  const e = row.evaluation;
  const evaluation: EvaluationDetail | null = e
    ? {
        status: e.status,
        aiScore: e.aiScore,
        rationale: e.rationale,
        criteria:
          e.relevance !== null &&
          e.clarity !== null &&
          e.helpfulness !== null &&
          e.cordiality !== null
            ? {
                relevance: e.relevance,
                clarity: e.clarity,
                helpfulness: e.helpfulness,
                cordiality: e.cordiality,
              }
            : null,
        provider:
          e.provider === 'gemini' || e.provider === 'mock' || e.provider === 'conduct'
            ? e.provider
            : null,
      }
    : null;

  return {
    ...toSummary(row),
    lastMessage: null,
    messages: row.messages.map((m): ChatMessage => ({
      id: m.id,
      senderId: m.senderId,
      content: m.content,
      createdAt: m.createdAt.toISOString(),
    })),
    evaluation,
    feedback: row.feedback
      ? { resolved: row.feedback.resolved, rating: row.feedback.rating }
      : null,
  };
}
