import express, { type ErrorRequestHandler } from 'express';
import { createAuthRouter } from './modules/auth/routes.js';
import type { TokenService } from './modules/auth/token.js';
import type { UserRepository } from './modules/users/repository.js';
import { healthRouter } from './routes/health.js';

export interface AppDeps {
  users: UserRepository;
  tokens: TokenService;
}

export function createApp({ users, tokens }: AppDeps) {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json());

  app.use('/api/health', healthRouter);
  app.use('/api/auth', createAuthRouter(tokens, users));

  app.use((_req, res) => {
    res.status(404).json({ error: 'Rota não encontrada' });
  });

  const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'Erro interno' });
  };
  app.use(errorHandler);

  return app;
}
