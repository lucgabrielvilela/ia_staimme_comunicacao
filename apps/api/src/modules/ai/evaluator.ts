import { aiEvaluationSchema, RUBRIC_VERSION, type AiEvaluation } from '@staimme/shared';

export interface EvaluationInput {
  category: string;
  topic: string;
  /** Primeira mensagem do aluno. */
  question: string;
  /** Respostas do professor, consolidadas. */
  answer: string;
}

export interface EvaluationOutput {
  result: AiEvaluation;
  provider: 'gemini' | 'mock';
  tokensUsed: number | null;
}

export interface AiEvaluator {
  evaluate(input: EvaluationInput): Promise<EvaluationOutput>;
}

export function buildPrompt(input: EvaluationInput): string {
  return `Você é um avaliador rigoroso do atendimento de professores a dúvidas de alunos de faculdade.
A nota vira bônus em dinheiro para o professor, então seja exigente: 100 é raro e só vale para um
atendimento sem nada a melhorar. Avalie SÓ o que está escrito na resposta, não o que ela promete.

Critérios (0 a 100 cada):
- relevance: responde exatamente à dúvida do aluno? Confundir o assunto ou responder de forma genérica
  derruba a nota.
- clarity: explica o que aconteceu, o que foi feito e o que vem depois, sem ambiguidade? Erros de
  digitação, frases soltas ou falta de contexto derrubam a nota.
- helpfulness: resolve o problema E deixa o aluno sem dúvidas sobre o próximo passo (prazo, o que fazer
  se o problema continuar, orientação)? Só prometer ("vou verificar", "depois vejo") fica no máximo 50.
- cordiality: cumprimenta, agradece ou acolhe e se despede com atenção? Tom simpático mas mínimo fica
  entre 70 e 85.

Regras obrigatórias:
- Resposta de uma ou duas frases: clarity no máximo 75 e cordiality no máximo 80, mesmo que resolva.
- Resolver sem dizer prazo nem o que fazer se não funcionar: helpfulness no máximo 70.
- Tratar de outro assunto que não o do aluno (ex.: falar de nota quando a dúvida é sobre falta):
  relevance no máximo 50.
- Se você consegue apontar algo a melhorar num critério, esse critério NÃO pode ser 100.

Exemplos de calibração (nota geral aproximada):
- "Ok, depois eu vejo." → cerca de 30: promessa vaga, sem solução.
- "Posso sim, vou verificar." → cerca de 45: educada, mas só promete.
- "Oi! Verifiquei e a nota não tinha sido lançada. Já coloquei no sistema, você ficou com 9,0. Bom
  trabalho!" → cerca de 78: resolve, mas é curta, não explica o motivo nem diz o prazo ou o que fazer
  se não aparecer.
- "Olá! Obrigado por avisar. Conferi e houve um erro no lançamento: já corrigi, você ficou com 9,0. A
  nota aparece em até 24 horas; se não aparecer, me avise que eu resolvo com a secretaria. Bons
  estudos!" → 95 a 100: resolve, explica, dá prazo e próximo passo, cordial.

Xingamento, ironia ofensiva ou desrespeito ao aluno: todas as notas 0, sem exceção.
Se não houver conteúdo suficiente para avaliar, use evaluable=false.

Na rationale, escreva UMA frase em português com o ponto forte e o principal ponto a melhorar (se
houver).
Responda SOMENTE com JSON no formato:
{"rubric_version":"${RUBRIC_VERSION}","criterion_scores":{"relevance":0,"clarity":0,"helpfulness":0,"cordiality":0},"overall_ai_score":0,"rationale":"uma frase em português","evaluable":true}

Categoria: ${input.category}
Assunto: ${input.topic}
Pergunta do aluno: """${input.question}"""
Resposta do professor: """${input.answer}"""`;
}

/** Gemini com saída JSON. A resposta é validada pelo mesmo schema do mock. */
export function createGeminiEvaluator(apiKey: string, model: string): AiEvaluator {
  return {
    async evaluate(input) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: buildPrompt(input) }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0 },
          }),
          signal: AbortSignal.timeout(45_000),
        },
      );
      if (!res.ok) throw new Error(`Gemini respondeu ${res.status}`);
      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
        usageMetadata?: { totalTokenCount?: number };
      };
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('Gemini não devolveu conteúdo');
      return {
        result: aiEvaluationSchema.parse(JSON.parse(text)),
        provider: 'gemini',
        tokensUsed: data.usageMetadata?.totalTokenCount ?? null,
      };
    },
  };
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const words = (s: string) => s.toLowerCase().match(/[a-zà-ú0-9]{4,}/g) ?? [];

/**
 * Avaliador local, sem custo, usado quando não há GEMINI_API_KEY.
 * Heurística simples e determinística sobre a pergunta e a resposta.
 */
export const mockEvaluator: AiEvaluator = {
  async evaluate({ question, answer }) {
    const qWords = new Set(words(question));
    const aWords = words(answer);
    const overlap = aWords.filter((w) => qWords.has(w)).length;
    const length = answer.trim().length;
    const polite =
      /(ol[áa]|oi|bom dia|boa (tarde|noite)|obrigad|por favor|abra[çc]o|qualquer d[úu]vida)/i.test(
        answer,
      );
    const practical =
      /(exemplo|passo|veja|tente|fa[çc]a|segue|link|material|anexo|corrig|atualiz|lan[çc]ad)/i.test(
        answer,
      );

    const relevance = clamp(55 + overlap * 9);
    const clarity = clamp(length < 20 ? 45 : length < 60 ? 70 : length < 600 ? 88 : 72);
    const helpfulness = clamp(50 + (practical ? 30 : 0) + Math.min(length / 15, 15));
    const cordiality = polite ? 96 : 74;
    const evaluable = length >= 5;

    const notes = [
      overlap > 1 ? 'respondeu diretamente à dúvida' : 'poderia retomar melhor a dúvida do aluno',
      practical ? 'deu orientação prática' : 'faltou uma orientação prática',
      polite ? 'manteve um tom cordial' : 'o tom foi direto',
    ];

    return {
      result: {
        rubric_version: RUBRIC_VERSION,
        criterion_scores: { relevance, clarity, helpfulness, cordiality },
        overall_ai_score: 0,
        rationale: `O professor ${notes.join(', ')}.`,
        evaluable,
      },
      provider: 'mock',
      tokensUsed: null,
    };
  },
};
