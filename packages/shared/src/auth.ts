import { z } from 'zod';
import { USER_ROLES, type UserRole } from './domain.js';
import type { User } from './entities.js';

/** Login simulado: o usuário escolhe um perfil de demonstração pelo id. */
export const loginRequestSchema = z.object({
  userId: z.string().min(1),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;

export interface AuthResponse {
  token: string;
  user: User;
}

export const userRoleSchema = z.enum(USER_ROLES);

/** Rótulo e rota inicial de cada perfil. */
export const ROLE_INFO: Record<UserRole, { label: string; home: string }> = {
  student: { label: 'Aluno', home: '/aluno' },
  teacher: { label: 'Professor', home: '/professor' },
  secretary: { label: 'Secretaria', home: '/secretaria' },
};
