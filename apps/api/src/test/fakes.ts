import type { DisciplineWithTeacher, TeacherSummary, User } from '@staimme/shared';
import { createApp } from '../app.js';
import type { PrismaClient } from '../lib/prisma.js';
import { createTokenService } from '../modules/auth/token.js';
import type { DisciplineRepository } from '../modules/disciplines/repository.js';
import type { UserCredentials, UserRepository } from '../modules/users/repository.js';

export const TEST_SECRET = 'segredo-de-teste-com-mais-de-32-caracteres';

interface StoredUser extends User {
  isDemo: boolean;
  passwordHash: string | null;
  inviteCodeHash: string | null;
  inviteExpiresAt: Date | null;
}

const base = {
  institution: 'faculdade' as const,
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
      course: 'CienciaComputacao',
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
      // Como o Prisma, recusa campos que não existem na tabela.
      const allowed = ['name', 'email', 'inviteCodeHash', 'inviteExpiresAt'];
      const unknown = Object.keys(data).filter((k) => !allowed.includes(k));
      if (unknown.length) throw new Error(`Campos inválidos: ${unknown.join(', ')}`);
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

/** Disciplinas em memória. `withConversations` simula disciplinas que já têm chamados. */
export function createFakeDisciplineRepository(
  users: () => StoredUser[],
  withConversations = new Set<string>(),
): DisciplineRepository & { items: DisciplineWithTeacher[] } {
  const items: DisciplineWithTeacher[] = [
    {
      id: 'd-bd',
      name: 'Banco de Dados',
      course: 'CienciaComputacao',
      period: 3,
      classGroup: 'CC-3',
      teacher: { id: 'u-prof', name: 'Profa. Ana' },
    },
    {
      id: 'd-redes',
      name: 'Redes de Computadores',
      course: 'CienciaComputacao',
      period: 4,
      classGroup: 'CC-4',
      teacher: { id: 'u-prof', name: 'Profa. Ana' },
    },
  ];
  let seq = 0;
  const teacherRef = (id: string) => {
    const t = users().find((u) => u.id === id)!;
    return { id: t.id, name: t.name };
  };

  return {
    items,
    list: async (filter = {}) =>
      items.filter(
        (d) =>
          (filter.course === undefined || d.course === filter.course) &&
          (filter.period === undefined || d.period === filter.period) &&
          (filter.teacherId === undefined || d.teacher.id === filter.teacherId),
      ),
    findById: async (id) => items.find((d) => d.id === id) ?? null,
    exists: async (name, classGroup) =>
      items.some((d) => d.name === name && d.classGroup === classGroup),
    create: async ({ teacherId, ...data }) => {
      const d = { ...data, id: `d-${++seq}`, teacher: teacherRef(teacherId) };
      items.push(d);
      return d;
    },
    updateTeacher: async (id, teacherId) => {
      const d = items.find((x) => x.id === id)!;
      d.teacher = teacherRef(teacherId);
      return d;
    },
    delete: async (id) => {
      items.splice(
        items.findIndex((d) => d.id === id),
        1,
      );
    },
    hasConversations: async (id) => withConversations.has(id),
  };
}

export function createTestApp(options: { disciplinesWithConversations?: string[] } = {}) {
  const tokens = createTokenService(TEST_SECRET);
  const store = seedUsers();
  const disciplines = createFakeDisciplineRepository(
    () => store,
    new Set(options.disciplinesWithConversations),
  );
  const users = createFakeUserRepository(
    store,
    (teacherId) => disciplines.items.filter((d) => d.teacher.id === teacherId).length,
  );
  // Rotas que usam o Prisma direto não são exercitadas nestes testes.
  const prisma = {} as PrismaClient;
  return { app: createApp({ users, disciplines, tokens, prisma }), tokens, users, disciplines };
}

/** Gera o header Authorization para o usuário informado. */
export async function authHeader(
  tokens: ReturnType<typeof createTokenService>,
  userId: string,
  role: User['role'],
) {
  return `Bearer ${await tokens.sign({ userId, role })}`;
}
