import { computeOverallAiScore, ISSUE_CATEGORIES } from '@staimme/shared';
import type { PrismaClient } from '../../lib/prisma.js';
import { conductEvaluation } from './conduct.js';
import type { AiEvaluator } from './evaluator.js';

const MAX_ATTEMPTS = 3;

/**
 * Avalia um chamado encerrado. Envia só a pergunta inicial do aluno e as
 * respostas do professor, e recalcula a nota pelos pesos (não confia na conta da IA).
 */
export async function evaluateConversation(
  prisma: PrismaClient,
  evaluator: AiEvaluator,
  conversationId: string,
) {
  const conversation = await prisma.conversation.findUniqueOrThrow({
    where: { id: conversationId },
    include: { messages: { orderBy: { createdAt: 'asc' } } },
  });
  const question =
    conversation.messages.find((m) => m.senderId === conversation.studentId)?.content ?? '';
  const answer = conversation.messages
    .filter((m) => m.senderId === conversation.teacherId)
    .map((m) => m.content)
    .join('\n');

  try {
    // Ofensa ao aluno zera a nota direto, sem chamar a IA.
    const conduct = conductEvaluation(answer);
    const { result, provider, tokensUsed } = conduct
      ? { result: conduct, provider: 'conduct' as const, tokensUsed: null }
      : await evaluator.evaluate({
          category: ISSUE_CATEGORIES[conversation.category].label,
          topic: conversation.suggestedTopic,
          question,
          answer,
        });
    const s = result.criterion_scores;
    await prisma.evaluation.update({
      where: { conversationId },
      data: {
        status: 'done',
        rubricVersion: result.rubric_version,
        ...s,
        aiScore: result.evaluable ? computeOverallAiScore(s) : null,
        rationale: result.rationale,
        evaluable: result.evaluable,
        provider,
        tokensUsed,
        calculatedAt: new Date(),
        attempts: { increment: 1 },
        lastError: null,
      },
    });
  } catch (err) {
    console.error(`Avaliação de IA falhou (${conversationId}): ${(err as Error).message}`);
    await prisma.evaluation.update({
      where: { conversationId },
      data: {
        status: 'failed',
        attempts: { increment: 1 },
        lastError: (err as Error).message.slice(0, 500),
      },
    });
  }
}

/** Fila simples: tenta de novo, a cada intervalo, avaliações pendentes ou que falharam. */
export function startEvaluationWorker(
  prisma: PrismaClient,
  evaluator: AiEvaluator,
  intervalMs = 30_000,
) {
  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      const queue = await prisma.evaluation.findMany({
        where: { status: { in: ['pending', 'failed'] }, attempts: { lt: MAX_ATTEMPTS } },
        select: { conversationId: true },
        take: 10,
      });
      for (const { conversationId } of queue)
        await evaluateConversation(prisma, evaluator, conversationId);
    } finally {
      running = false;
    }
  };
  const timer = setInterval(() => void tick(), intervalMs);
  void tick();
  return {
    /** Avalia na hora, sem esperar o próximo ciclo. */
    trigger: (conversationId: string) =>
      void evaluateConversation(prisma, evaluator, conversationId),
    stop: () => clearInterval(timer),
  };
}
