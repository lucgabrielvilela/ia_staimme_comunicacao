import { aiEvaluationSchema } from '@staimme/shared';
import { describe, expect, it } from 'vitest';
import { buildPrompt, mockEvaluator } from './evaluator.js';

const input = {
  category: 'Dúvidas de Notas / Provas',
  topic: 'Revisão de nota de prova',
  question: 'Professora, posso pedir revisão da questão 3 da prova de banco de dados?',
  answer:
    'Olá! Pode sim. Revisei a questão 3 da prova e ela vale 1,5 ponto. Já atualizei a nota no sistema. Qualquer dúvida, me procure.',
};

describe('mockEvaluator', () => {
  it('devolve um JSON válido pelo schema da rubrica', async () => {
    const { result, provider } = await mockEvaluator.evaluate(input);
    expect(aiEvaluationSchema.safeParse(result).success).toBe(true);
    expect(provider).toBe('mock');
  });

  it('valoriza resposta cordial, prática e ligada à pergunta', async () => {
    const good = (await mockEvaluator.evaluate(input)).result.criterion_scores;
    const bad = (await mockEvaluator.evaluate({ ...input, answer: 'ok' })).result.criterion_scores;
    expect(good.cordiality).toBeGreaterThan(bad.cordiality);
    expect(good.relevance).toBeGreaterThan(bad.relevance);
    expect(good.helpfulness).toBeGreaterThan(bad.helpfulness);
  });

  it('é determinístico', async () => {
    expect(await mockEvaluator.evaluate(input)).toEqual(await mockEvaluator.evaluate(input));
  });
});

describe('buildPrompt', () => {
  it('envia só a pergunta e a resposta, com a rubrica', () => {
    const prompt = buildPrompt(input);
    expect(prompt).toContain(input.question);
    expect(prompt).toContain(input.answer);
    expect(prompt).toContain('"rubric_version":"1.0-mvp"');
  });
});
