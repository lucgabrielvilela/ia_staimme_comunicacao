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
Avalie SÓ o que está escrito na resposta do professor, não o que ele promete fazer depois.

Critérios (0 a 100 cada):
- relevance: responde exatamente à dúvida do aluno? Confundir o assunto (ex.: falar de nota quando a
  dúvida é sobre falta) ou responder de forma genérica derruba a nota.
- clarity: é fácil de entender, bem escrita e sem ambiguidade? Erros de digitação, frases soltas ou
  falta de informações básicas (o que foi feito, quando, como) derrubam a nota.
- helpfulness: resolve o problema ou deixa claro o próximo passo? Só prometer ("vou verificar", "depois
  vejo") sem prazo, sem resultado e sem orientação é pouco útil: no máximo 50.
- cordiality: cumprimenta, trata o aluno com respeito e atenção? Resposta seca e mínima fica no máximo 70.

Escala (use a faixa inteira, sem medo de notas baixas):
- 90 a 100: exemplar. Resolve ou explica com detalhes, dá prazo ou próximo passo e é cordial. Raro.
- 70 a 89: boa, mas falta algo (prazo, detalhe, orientação).
- 40 a 69: mediana. Curta, vaga, só promessa ou com erros.
- 0 a 39: não ajuda, foge da dúvida ou é ríspida.
Uma resposta de uma frase quase nunca passa de 60 em clarity e helpfulness.

Xingamento, ironia ofensiva ou desrespeito ao aluno: todas as notas 0, sem exceção.
Se não houver conteúdo suficiente para avaliar, use evaluable=false.

Na rationale, escreva UMA frase em português com o ponto forte e o principal ponto a melhorar.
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
            generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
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
