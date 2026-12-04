import { createApp } from './app.js';
import type { Env } from './env.js';
import { createPrismaClient } from './lib/prisma.js';
import { createGeminiEvaluator, mockEvaluator } from './modules/ai/evaluator.js';
import { createTokenService } from './modules/auth/token.js';
import { createPrismaDisciplineRepository } from './modules/disciplines/repository.js';
import { createPrismaUserRepository } from './modules/users/repository.js';

/** Monta a API com as dependências reais; usado pelo servidor local e pela Vercel. */
export function bootstrap(env: Env, onConversationClosed: (conversationId: string) => void) {
  const prisma = createPrismaClient(env.DATABASE_URL);
  const evaluator = env.GEMINI_API_KEY
    ? createGeminiEvaluator(env.GEMINI_API_KEY, env.GEMINI_MODEL)
    : mockEvaluator;

  const app = createApp({
    users: createPrismaUserRepository(prisma),
    disciplines: createPrismaDisciplineRepository(prisma),
    tokens: createTokenService(env.AUTH_SECRET),
    prisma,
    onConversationClosed,
  });
  return { app, prisma, evaluator };
}

export function describeEvaluator(env: Env) {
  return env.GEMINI_API_KEY ? `Gemini (${env.GEMINI_MODEL})` : 'mock local';
}
