import { Router, type Response } from 'express';
import {
  activateAccountSchema,
  demoLoginSchema,
  loginSchema,
  registerStudentSchema,
  type AuthResponse,
  type User,
} from '@staimme/shared';
import { hashSecret, verifySecret } from '../../lib/password.js';
import { parseBody } from '../../lib/validation.js';
import type { UserRepository } from '../users/repository.js';
import { requireAuth } from './middleware.js';
import type { TokenService } from './token.js';

export function createAuthRouter(tokens: TokenService, users: UserRepository): Router {
  const router = Router();

  async function respondWithSession(res: Response, user: User, status = 200) {
    const token = await tokens.sign({ userId: user.id, role: user.role });
    res.status(status).json({ token, user } satisfies AuthResponse);
  }

  /** Perfis de demonstração exibidos na tela de login. */
  router.get('/demo-users', async (_req, res) => {
    res.json(await users.listDemoUsers());
  });

  router.post('/demo-login', async (req, res) => {
    const body = parseBody(demoLoginSchema, req, res);
    if (!body) return;

    const user = await users.findDemoUser(body.userId);
    if (!user) {
      res.status(401).json({ error: 'Perfil de demonstração não encontrado' });
      return;
    }
    await respondWithSession(res, user);
  });

  router.post('/login', async (req, res) => {
    const body = parseBody(loginSchema, req, res);
    if (!body) return;

    const credentials = await users.findCredentials(body.email);
    const valid = await verifySecret(body.password, credentials?.passwordHash ?? null);
    if (!credentials || !valid) {
      res.status(401).json({ error: 'E-mail ou senha incorretos' });
      return;
    }
    await respondWithSession(res, credentials.user);
  });

  router.post('/register', async (req, res) => {
    const body = parseBody(registerStudentSchema, req, res);
    if (!body) return;

    if (await users.emailExists(body.email)) {
      res.status(409).json({ error: 'Já existe uma conta com este e-mail' });
      return;
    }
    const { password, ...data } = body;
    const user = await users.createStudent({ ...data, passwordHash: await hashSecret(password) });
    await respondWithSession(res, user, 201);
  });

  /** Primeiro acesso do professor com o código gerado pela secretaria. */
  router.post('/activate', async (req, res) => {
    const body = parseBody(activateAccountSchema, req, res);
    if (!body) return;

    const credentials = await users.findCredentials(body.email);
    const notExpired = (credentials?.inviteExpiresAt?.getTime() ?? 0) > Date.now();
    const valid = await verifySecret(body.code, credentials?.inviteCodeHash ?? null);
    if (!credentials || !valid || !notExpired) {
      res.status(401).json({ error: 'Código inválido ou expirado. Peça um novo à secretaria.' });
      return;
    }
    await users.activate(credentials.user.id, await hashSecret(body.password));
    await respondWithSession(res, credentials.user);
  });

  router.get('/me', requireAuth(tokens, users), (_req, res) => {
    res.json(res.locals.user);
  });

  return router;
}
