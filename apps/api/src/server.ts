import { bootstrap, describeEvaluator } from './bootstrap.js';
import { loadEnv } from './env.js';
import { startEvaluationWorker } from './modules/ai/worker.js';

/** Servidor local: além da API, mantém a fila de avaliações rodando em segundo plano. */
const env = loadEnv();
let trigger: (conversationId: string) => void = () => {};
const { app, prisma, evaluator } = bootstrap(env, (id) => trigger(id));
trigger = startEvaluationWorker(prisma, evaluator).trigger;

app.listen(env.PORT, () => {
  console.log(`StAimme API rodando em http://localhost:${env.PORT}`);
  console.log(`Avaliação de IA: ${describeEvaluator(env)}`);
});
