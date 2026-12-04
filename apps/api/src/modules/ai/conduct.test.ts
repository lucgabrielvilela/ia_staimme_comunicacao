import { describe, expect, it } from 'vitest';
import { conductEvaluation, findOffensiveTerms } from './conduct.js';

describe('regra de conduta', () => {
  it('encontra xingamentos com acento, maiúscula e pontuação', () => {
    expect(findOffensiveTerms('Vai se lascar, seu BURRO!')).toEqual(['burro', 'vai se lascar']);
    expect(findOffensiveTerms('Que pergunta estúpida')).toEqual(['estupida']);
  });

  it('não confunde palavras que só contêm o termo', () => {
    expect(findOffensiveTerms('Use o burrito de exemplo e a computação em nuvem')).toEqual([]);
    expect(findOffensiveTerms('Olá! Revisei a questão 3 e atualizei a nota.')).toEqual([]);
  });

  it('zera todos os critérios quando há ofensa', () => {
    const result = conductEvaluation('vai se lascar seu burro');
    expect(result?.criterion_scores).toEqual({
      relevance: 0,
      clarity: 0,
      helpfulness: 0,
      cordiality: 0,
    });
    expect(result?.rationale).toContain('regra de conduta');
  });

  it('não interfere em respostas educadas', () => {
    expect(conductEvaluation('Oi! Segue o material da aula, qualquer dúvida me chame.')).toBeNull();
  });
});
