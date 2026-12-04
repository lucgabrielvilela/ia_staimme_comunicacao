import express, { type ErrorRequestHandler } from 'express';
import type { PrismaClient } from './lib/prisma.js';
import { requireAuth, requireRole } from './modules/auth/middleware.js';
import { createAuthRouter } from './modules/auth/routes.js';
import type { TokenService } from './modules/auth/token.js';
import { createConversationsRouter } from './modules/conversations/routes.js';
import type { DisciplineRepository } from './modules/disciplines/repository.js';
import { createMyDisciplinesRouter } from './modules/disciplines/routes.js';
import { createBonusRouter, createMyScoreRouter } from './modules/scoring/routes.js';
import { createSecretaryRouter } from './modules/secretary/routes.js';
import type { UserRepository } from './modules/users/repository.js';

export interface AppDeps {
  users: UserRepository;
  disciplines: DisciplineRepository;
  tokens: TokenService;
  prisma: PrismaClient;
  /** Disparado quando um chamado é encerrado (avaliação de IA). */
  onConversationClosed?: (conversationId: string) => void;
}

export function createApp({ users, disciplines, tokens, prisma, onConversationClosed }: AppDeps) {
  const app = express();
  const authenticated = requireAuth(tokens, users);

  app.disable('x-powered-by');
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'staimme-api' });
  });
  app.use('/api/auth', createAuthRouter(tokens, users));
  app.use('/api/me/disciplines', authenticated, createMyDisciplinesRouter(disciplines));
  app.use('/api/me/score', authenticated, requireRole('teacher'), createMyScoreRouter(prisma));
  app.use(
    '/api/conversations',
    authenticated,
    createConversationsRouter(prisma, { onClosed: onConversationClosed ?? (() => {}) }),
  );
  app.use(
    '/api/secretaria/bonus',
    authenticated,
    requireRole('secretary'),
    createBonusRouter(prisma),
  );
  app.use(
    '/api/secretaria',
    authenticated,
    requireRole('secretary'),
    createSecretaryRouter(users, disciplines),
  );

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
