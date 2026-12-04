import type { RequestHandler } from 'express';
import type { User, UserRole } from '@staimme/shared';
import type { UserRepository } from '../users/repository.js';
import type { TokenService } from './token.js';

declare module 'express-serve-static-core' {
  interface Locals {
    user?: User;
  }
}

/** Exige um Bearer token válido e carrega o usuário em `res.locals.user`. */
export function requireAuth(tokens: TokenService, users: UserRepository): RequestHandler {
  return async (req, res, next) => {
    const header = req.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
    const payload = token ? await tokens.verify(token) : null;
    const user = payload ? await users.findById(payload.userId) : null;

    if (!user) {
      res.status(401).json({ error: 'Não autenticado' });
      return;
    }
    res.locals.user = user;
    next();
  };
}

/** Restringe a rota aos perfis informados. Use depois de `requireAuth`. */
export function requireRole(...roles: UserRole[]): RequestHandler {
  return (_req, res, next) => {
    const user = res.locals.user;
    if (!user || !roles.includes(user.role)) {
      res.status(403).json({ error: 'Acesso negado para este perfil' });
      return;
    }
    next();
  };
}
