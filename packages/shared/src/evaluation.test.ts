import { describe, expect, it } from 'vitest';
import { aiEvaluationSchema, computeOverallAiScore } from './evaluation.js';

const sample = {
  rubric_version: '1.0-mvp',
  criterion_scores: { relevance: 90, clarity: 85, helpfulness: 95, cordiality: 100 },
  overall_ai_score: 91.5,
  rationale: 'O professor explicou o algoritmo com clareza e forneceu exemplo prático.',
  evaluable: true,
};

describe('aiEvaluationSchema', () => {
  it('aceita o exemplo do documento de requisitos', () => {
    expect(aiEvaluationSchema.parse(sample)).toEqual(sample);
  });

  it('rejeita critério fora da faixa 0–100', () => {
    const invalid = { ...sample, criterion_scores: { ...sample.criterion_scores, clarity: 120 } };
    expect(aiEvaluationSchema.safeParse(invalid).success).toBe(false);
  });
});

describe('computeOverallAiScore', () => {
  it('recalcula a média ponderada (o exemplo do documento dizia 91.5, o correto é 91.75)', () => {
    expect(computeOverallAiScore(sample.criterion_scores)).toBe(91.75);
  });

  it('retorna 100 quando todos os critérios são 100', () => {
    expect(
      computeOverallAiScore({ relevance: 100, clarity: 100, helpfulness: 100, cordiality: 100 }),
    ).toBe(100);
  });
});
