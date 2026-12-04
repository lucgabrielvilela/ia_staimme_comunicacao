import { Router } from 'express';
import { loginRequestSchema, type AuthResponse } from '@staimme/shared';
import type { UserRepository } from '../users/repository.js';
import { requireAuth } from './middleware.js';
import type { TokenService } from './token.js';

export function createAuthRouter(tokens: TokenService, users: UserRepository): Router {
  const router = Router();

  /** Perfis de demonstração exibidos na tela de login. */
  router.get('/demo-users', async (_req, res) => {
    res.json(await users.listDemoUsers());
  });

  router.post('/login', async (req, res) => {
    const body = loginRequestSchema.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: 'Requisição inválida' });
      return;
    }

    const user = await users.findById(body.data.userId);
    if (!user) {
      res.status(401).json({ error: 'Usuário não encontrado' });
      return;
    }

    const token = await tokens.sign({ userId: user.id, role: user.role });
    res.json({ token, user } satisfies AuthResponse);
  });

  router.get('/me', requireAuth(tokens, users), (_req, res) => {
    res.json(res.locals.user);
  });

  return router;
}
