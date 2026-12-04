import { waitUntil } from '@vercel/functions';
import { bootstrap } from './bootstrap.js';
import { loadEnv } from './env.js';
import { evaluateConversation } from './modules/ai/worker.js';

/**
 * Entrada da API na Vercel. Sem processo contínuo, não há fila em segundo plano:
 * a avaliação roda logo após o encerramento (waitUntil mantém a função viva até
 * terminar) e, se falhar, o professor pede outra tentativa pelo botão.
 */
const { app, prisma, evaluator } = bootstrap(loadEnv(), (id) =>
  waitUntil(evaluateConversation(prisma, evaluator, id)),
);

export default app;
