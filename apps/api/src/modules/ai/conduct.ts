import { RUBRIC_VERSION, type AiEvaluation } from '@staimme/shared';

/**
 * Regra de conduta aplicada antes da IA: xingamento ou desrespeito ao aluno
 * zera o atendimento, sem gastar uma chamada de IA e sem depender do modelo.
 */
const OFFENSIVE_TERMS = [
  'burro',
  'burra',
  'idiota',
  'imbecil',
  'otario',
  'otaria',
  'estupido',
  'estupida',
  'retardado',
  'retardada',
  'babaca',
  'anta',
  'jumento',
  'mula',
  'vagabundo',
  'vagabunda',
  'desgracado',
  'desgracada',
  'arrombado',
  'arrombada',
  'cretino',
  'cretina',
  'palhaco',
  'inutil',
  'porra',
  'caralho',
  'merda',
  'bosta',
  'puta',
  'foda',
  'fodase',
  'cu',
  'vai se lascar',
  'vai se ferrar',
  'vai se foder',
  'vai tomar no',
  'cala a boca',
  'cala boca',
  'se vira',
  'nao enche',
  'problema seu',
];

/** Minúsculas, sem acentos e sem pontuação, para comparar palavra por palavra. */
function normalize(text: string): string {
  return ` ${text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()} `;
}

/** Termos ofensivos encontrados no texto (palavra ou expressão inteira). */
export function findOffensiveTerms(text: string): string[] {
  const normalized = normalize(text);
  return OFFENSIVE_TERMS.filter((term) => normalized.includes(` ${term} `));
}

/** Avaliação zerada quando a resposta do professor fere a regra de conduta. */
export function conductEvaluation(answer: string): AiEvaluation | null {
  const terms = findOffensiveTerms(answer);
  if (!terms.length) return null;
  return {
    rubric_version: RUBRIC_VERSION,
    criterion_scores: { relevance: 0, clarity: 0, helpfulness: 0, cordiality: 0 },
    overall_ai_score: 0,
    rationale: `Atendimento zerado pela regra de conduta: a resposta usa linguagem ofensiva ou desrespeitosa com o aluno (${terms.map((t) => `"${t}"`).join(', ')}).`,
    evaluable: true,
  };
}
