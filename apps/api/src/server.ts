import { createApp } from './app.js';
import { loadEnv } from './env.js';
import { createPrismaClient } from './lib/prisma.js';
import { createGeminiEvaluator, mockEvaluator } from './modules/ai/evaluator.js';
import { startEvaluationWorker } from './modules/ai/worker.js';
import { createTokenService } from './modules/auth/token.js';
import { createPrismaDisciplineRepository } from './modules/disciplines/repository.js';
import { createPrismaUserRepository } from './modules/users/repository.js';

const env = loadEnv();
const prisma = createPrismaClient(env.DATABASE_URL);

const evaluator = env.GEMINI_API_KEY
  ? createGeminiEvaluator(env.GEMINI_API_KEY, env.GEMINI_MODEL)
  : mockEvaluator;
const worker = startEvaluationWorker(prisma, evaluator);

const app = createApp({
  users: createPrismaUserRepository(prisma),
  disciplines: createPrismaDisciplineRepository(prisma),
  tokens: createTokenService(env.AUTH_SECRET),
  prisma,
  onConversationClosed: worker.trigger,
});

app.listen(env.PORT, () => {
  console.log(`StAimme API rodando em http://localhost:${env.PORT}`);
  console.log(
    `Avaliação de IA: ${env.GEMINI_API_KEY ? `Gemini (${env.GEMINI_MODEL})` : 'mock local'}`,
  );
});
