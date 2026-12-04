import type { TeacherSummary, User } from '@staimme/shared';
import { createApp } from '../app.js';
import { createTokenService } from '../modules/auth/token.js';
import type { UserCredentials, UserRepository } from '../modules/users/repository.js';

export const TEST_SECRET = 'segredo-de-teste-com-mais-de-32-caracteres';

interface StoredUser extends User {
  isDemo: boolean;
  passwordHash: string | null;
  inviteCodeHash: string | null;
  inviteExpiresAt: Date | null;
}

const base = {
  institution: 'IFPE_Garanhuns' as const,
  passwordHash: null,
  inviteCodeHash: null,
  inviteExpiresAt: null,
};

export function seedUsers(): StoredUser[] {
  return [
    {
      ...base,
      id: 'u-aluno',
      name: 'Lucas Ferreira',
      email: 'lucas@x.br',
      role: 'student',
      course: 'ADS',
      period: 3,
      isDemo: true,
    },
    { ...base, id: 'u-prof', name: 'Profa. Ana', email: 'ana@x.br', role: 'teacher', isDemo: true },
    {
      ...base,
      id: 'u-sec',
      name: 'Renata (Secretaria)',
      email: 'secretaria@x.br',
      role: 'secretary',
      isDemo: true,
    },
  ];
}

function publicUser(u: StoredUser): User {
  const { isDemo: _d, passwordHash: _p, inviteCodeHash: _i, inviteExpiresAt: _e, ...user } = u;
  return user;
}

/** Repositório em memória que imita o comportamento do Prisma. */
export function createFakeUserRepository(
  users: StoredUser[] = seedUsers(),
  countDisciplines: (teacherId: string) => number = () => 0,
): UserRepository & { users: StoredUser[] } {
  let seq = 0;
  const summary = (u: StoredUser): TeacherSummary => ({
    id: u.id,
    name: u.name,
    email: u.email,
    active: u.passwordHash !== null || u.isDemo,
    disciplineCount: countDisciplines(u.id),
  });
  const byEmail = (email: string) => users.find((u) => u.email === email);

  return {
    users,
    findById: async (id) => {
      const u = users.find((x) => x.id === id);
      return u ? publicUser(u) : null;
    },
    findDemoUser: async (id) => {
      const u = users.find((x) => x.id === id && x.isDemo);
      return u ? publicUser(u) : null;
    },
    listDemoUsers: async () => users.filter((u) => u.isDemo).map(publicUser),
    findCredentials: async (email): Promise<UserCredentials | null> => {
      const u = byEmail(email);
      return u
        ? {
            user: publicUser(u),
            passwordHash: u.passwordHash,
            inviteCodeHash: u.inviteCodeHash,
            inviteExpiresAt: u.inviteExpiresAt,
          }
        : null;
    },
    emailExists: async (email) => Boolean(byEmail(email)),
    createStudent: async ({ passwordHash, ...data }) => {
      const u: StoredUser = {
        ...base,
        ...data,
        passwordHash,
        id: `new-${++seq}`,
        role: 'student',
        isDemo: false,
      };
      users.push(u);
      return publicUser(u);
    },
    createTeacher: async (data) => {
      const u: StoredUser = {
        ...base,
        ...data,
        id: `new-${++seq}`,
        role: 'teacher',
        isDemo: false,
      };
      users.push(u);
      return summary(u);
    },
    setInvite: async (id, inviteCodeHash, inviteExpiresAt) => {
      Object.assign(
        users.find((u) => u.id === id)!,
        { inviteCodeHash, inviteExpiresAt },
      );
    },
    activate: async (id, passwordHash) => {
      Object.assign(
        users.find((u) => u.id === id)!,
        {
          passwordHash,
          inviteCodeHash: null,
          inviteExpiresAt: null,
        },
      );
    },
    listTeachers: async () => users.filter((u) => u.role === 'teacher').map(summary),
    findTeacher: async (id) => {
      const u = users.find((x) => x.id === id && x.role === 'teacher');
      return u ? summary(u) : null;
    },
  };
}

export function createTestApp() {
  const tokens = createTokenService(TEST_SECRET);
  const users = createFakeUserRepository();
  return { app: createApp({ users, tokens }), tokens, users };
}
