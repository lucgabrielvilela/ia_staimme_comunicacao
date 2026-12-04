import { describe, expect, it } from 'vitest';
import { bonusForScore, computeMonthlyScore, feedbackScore, punctualityScore } from './score.js';
import { slaStatus } from './conversation.js';

describe('pontualidade', () => {
  it('100 até 24h, 0 a partir de 72h e linear no meio', () => {
    expect(punctualityScore(2)).toBe(100);
    expect(punctualityScore(24)).toBe(100);
    expect(punctualityScore(48)).toBe(50);
    expect(punctualityScore(80)).toBe(0);
  });
});

describe('feedback', () => {
  it('converte estrelas em 0–100', () => {
    expect(feedbackScore(1)).toBe(0);
    expect(feedbackScore(5)).toBe(100);
    expect(feedbackScore(4)).toBe(75);
  });
});

describe('computeMonthlyScore', () => {
  it('aplica os pesos 4/3/3 e chega a 1000 no caso perfeito', () => {
    const r = computeMonthlyScore([{ aiScore: 100, responseHours: 1, rating: 5 }]);
    expect(r.score).toBe(1000);
  });

  it('combina os componentes pela média', () => {
    const r = computeMonthlyScore([
      { aiScore: 90, responseHours: 10, rating: 5 },
      { aiScore: 80, responseHours: 48, rating: 4 },
    ]);
    expect(r.ai).toBe(85);
    expect(r.punctuality).toBe(75);
    expect(r.feedback).toBe(87.5);
    expect(r.score).toBe(Math.round(85 * 4 + 75 * 3 + 87.5 * 3));
  });

  it('usa feedback neutro quando nenhum aluno avaliou', () => {
    const r = computeMonthlyScore([{ aiScore: 80, responseHours: 5, rating: null }]);
    expect(r.feedback).toBe(70);
    expect(r.rated).toBe(0);
  });

  it('zera tudo sem atendimentos', () => {
    expect(computeMonthlyScore([]).score).toBe(0);
  });
});

describe('bônus', () => {
  it('escolhe a faixa pelo score', () => {
    expect(bonusForScore(950).amountCents).toBe(50_000);
    expect(bonusForScore(900).label).toBe('Excelente');
    expect(bonusForScore(850).amountCents).toBe(30_000);
    expect(bonusForScore(720).amountCents).toBe(15_000);
    expect(bonusForScore(400).amountCents).toBe(0);
  });
});

describe('slaStatus', () => {
  const now = new Date('2026-12-10T12:00:00Z');
  it('fica ok depois de respondido', () => {
    expect(slaStatus('2026-12-01T00:00:00Z', '2026-12-05T00:00:00Z', now)).toBe('ok');
  });
  it('avisa após 24h e atrasa após 48h sem resposta', () => {
    expect(slaStatus('2026-12-09T06:00:00Z', null, now)).toBe('warning');
    expect(slaStatus('2026-12-07T12:00:00Z', null, now)).toBe('overdue');
    expect(slaStatus('2026-12-10T06:00:00Z', null, now)).toBe('ok');
  });
});
