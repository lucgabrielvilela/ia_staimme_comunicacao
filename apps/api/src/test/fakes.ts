import type { User } from '@staimme/shared';
import { createApp } from '../app.js';
import { createTokenService } from '../modules/auth/token.js';
import type { UserRepository } from '../modules/users/repository.js';

export const TEST_SECRET = 'segredo-de-teste-com-mais-de-32-caracteres';

export const USERS: User[] = [
  {
    id: 'u-aluno',
    name: 'Lucas Ferreira',
    email: 'lucas@x.br',
    role: 'student',
    institution: 'IFPE_Garanhuns',
    course: 'ADS',
    period: 3,
  },
  {
    id: 'u-prof',
    name: 'Profa. Ana',
    email: 'ana@x.br',
    role: 'teacher',
    institution: 'IFPE_Garanhuns',
  },
  {
    id: 'u-sec',
    name: 'Renata (Secretaria)',
    email: 'secretaria@x.br',
    role: 'secretary',
    institution: 'IFPE_Garanhuns',
  },
];

export function createFakeUserRepository(users: User[] = USERS): UserRepository {
  return {
    findById: async (id) => users.find((u) => u.id === id) ?? null,
    listDemoUsers: async () => users,
  };
}

export function createTestApp() {
  const tokens = createTokenService(TEST_SECRET);
  return { app: createApp({ users: createFakeUserRepository(), tokens }), tokens };
}
