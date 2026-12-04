/**
 * Motor determinístico do score mensal do professor (0 a 1000):
 *   Score = Nota_IA × 4 + Pontualidade × 3 + Feedback_Aluno × 3
 * Cada componente vai de 0 a 100.
 */

export const SCORE_WEIGHTS = { ai: 4, punctuality: 3, feedback: 3 } as const;

/** Usado quando nenhum aluno avaliou no mês, para não punir nem premiar. */
export const NEUTRAL_FEEDBACK = 70;

/** 100 se respondeu em até 24h, cai linearmente até 0 em 72h. */
export function punctualityScore(hours: number): number {
  if (hours <= 24) return 100;
  if (hours >= 72) return 0;
  return Math.round(((72 - hours) / 48) * 100);
}

/** Estrelas de 1 a 5 viram 0 a 100. */
export function feedbackScore(rating: number): number {
  return ((rating - 1) / 4) * 100;
}

export interface ScoreInput {
  aiScore: number | null;
  responseHours: number | null;
  rating: number | null;
}

export interface ScoreBreakdown {
  ai: number;
  punctuality: number;
  feedback: number;
  score: number;
  conversations: number;
  evaluated: number;
  rated: number;
}

const avg = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
const round1 = (n: number) => Math.round(n * 10) / 10;

export function computeMonthlyScore(items: ScoreInput[]): ScoreBreakdown {
  const ai = items.flatMap((i) => (i.aiScore === null ? [] : [i.aiScore]));
  const punct = items.flatMap((i) =>
    i.responseHours === null ? [] : [punctualityScore(i.responseHours)],
  );
  const fb = items.flatMap((i) => (i.rating === null ? [] : [feedbackScore(i.rating)]));

  const aiAvg = ai.length ? avg(ai) : 0;
  const punctAvg = punct.length ? avg(punct) : 0;
  const fbAvg = fb.length ? avg(fb) : items.length ? NEUTRAL_FEEDBACK : 0;

  return {
    ai: round1(aiAvg),
    punctuality: round1(punctAvg),
    feedback: round1(fbAvg),
    score: Math.round(
      aiAvg * SCORE_WEIGHTS.ai +
        punctAvg * SCORE_WEIGHTS.punctuality +
        fbAvg * SCORE_WEIGHTS.feedback,
    ),
    conversations: items.length,
    evaluated: ai.length,
    rated: fb.length,
  };
}

export const BONUS_TIERS = [
  { min: 900, label: 'Excelente', amountCents: 50_000 },
  { min: 800, label: 'Muito bom', amountCents: 30_000 },
  { min: 700, label: 'Bom', amountCents: 15_000 },
  { min: 0, label: 'Regular', amountCents: 0 },
] as const;

export type BonusTier = (typeof BONUS_TIERS)[number];

export function bonusForScore(score: number): BonusTier {
  return BONUS_TIERS.find((t) => score >= t.min)!;
}

export function formatBRL(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/** Mês no formato AAAA-MM. */
export function monthKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function monthRange(month: string): { start: Date; end: Date } {
  const [y, m] = month.split('-').map(Number) as [number, number];
  return { start: new Date(y, m - 1, 1), end: new Date(y, m, 1) };
}

export interface TeacherScore extends ScoreBreakdown {
  teacher: { id: string; name: string; email: string };
  tier: string;
  amountCents: number;
  proposal: { status: 'pending' | 'approved' | 'rejected'; comment: string | null } | null;
}

export interface MyScore extends ScoreBreakdown {
  month: string;
  tier: string;
  amountCents: number;
  proposalStatus: 'pending' | 'approved' | 'rejected' | null;
  items: {
    conversationId: string;
    suggestedTopic: string;
    discipline: string;
    closedAt: string;
    aiScore: number | null;
    rationale: string | null;
    responseHours: number | null;
    rating: number | null;
  }[];
}
