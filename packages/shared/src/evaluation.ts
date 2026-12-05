import { z } from 'zod';

/** Pesos da rubrica de IA (somam 1). */
export const AI_CRITERIA_WEIGHTS = {
  relevance: 0.3,
  clarity: 0.25,
  helpfulness: 0.3,
  cordiality: 0.15,
} as const;

/** Versão da rubrica enviada à IA; muda quando os critérios ou a escala mudam. */
export const RUBRIC_VERSION = '2.1';

const criterionScore = z.number().min(0).max(100);

/** Schema da resposta JSON exigida da IA. */
export const aiEvaluationSchema = z.object({
  rubric_version: z.literal(RUBRIC_VERSION),
  criterion_scores: z.object({
    relevance: criterionScore,
    clarity: criterionScore,
    helpfulness: criterionScore,
    cordiality: criterionScore,
  }),
  overall_ai_score: z.number().min(0).max(100),
  rationale: z.string().min(1),
  evaluable: z.boolean(),
});

export type AiEvaluation = z.infer<typeof aiEvaluationSchema>;

/**
 * Média ponderada calculada no backend. O `overall_ai_score` devolvido pela IA
 * é ignorado: a nota oficial é sempre recalculada a partir dos critérios.
 */
export function computeOverallAiScore(scores: AiEvaluation['criterion_scores']): number {
  const total = (Object.keys(AI_CRITERIA_WEIGHTS) as (keyof typeof AI_CRITERIA_WEIGHTS)[]).reduce(
    (sum, key) => sum + scores[key] * AI_CRITERIA_WEIGHTS[key],
    0,
  );
  return Math.round(total * 100) / 100;
}
