import { INSTITUTION, type CourseType, type TeacherSummary, type User } from '@staimme/shared';
import type { PrismaClient } from '../../lib/prisma.js';

export interface UserCredentials {
  user: User;
  passwordHash: string | null;
  inviteCodeHash: string | null;
  inviteExpiresAt: Date | null;
}

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  /** Só devolve usuários marcados como demonstração. */
  findDemoUser(id: string): Promise<User | null>;
  /** Perfis disponíveis no acesso de demonstração, ordenados por perfil e nome. */
  listDemoUsers(): Promise<User[]>;
  findCredentials(email: string): Promise<UserCredentials | null>;
  emailExists(email: string): Promise<boolean>;
  createStudent(data: {
    name: string;
    email: string;
    passwordHash: string;
    course: CourseType;
    period: number;
  }): Promise<User>;
  createTeacher(data: {
    name: string;
    email: string;
    inviteCodeHash: string;
    inviteExpiresAt: Date;
  }): Promise<TeacherSummary>;
  setInvite(userId: string, inviteCodeHash: string, inviteExpiresAt: Date): Promise<void>;
  /** Define a senha e invalida o código de primeiro acesso. */
  activate(userId: string, passwordHash: string): Promise<void>;
  listTeachers(): Promise<TeacherSummary[]>;
  findTeacher(id: string): Promise<TeacherSummary | null>;
}

type DbUser = Awaited<ReturnType<PrismaClient['user']['findUniqueOrThrow']>>;

export function toUser(row: DbUser): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    institution: INSTITUTION,
    ...(row.course ? { course: row.course } : {}),
    ...(row.period ? { period: row.period } : {}),
  };
}

export function createPrismaUserRepository(prisma: PrismaClient): UserRepository {
  const teacherSelect = {
    id: true,
    name: true,
    email: true,
    passwordHash: true,
    isDemo: true,
    _count: { select: { disciplines: true } },
  } as const;

  type TeacherRow = {
    id: string;
    name: string;
    email: string;
    passwordHash: string | null;
    isDemo: boolean;
    _count: { disciplines: number };
  };

  const toTeacherSummary = (row: TeacherRow): TeacherSummary => ({
    id: row.id,
    name: row.name,
    email: row.email,
    active: row.passwordHash !== null || row.isDemo,
    disciplineCount: row._count.disciplines,
  });

  return {
    async findById(id) {
      const row = await prisma.user.findUnique({ where: { id } });
      return row ? toUser(row) : null;
    },
    async findDemoUser(id) {
      const row = await prisma.user.findFirst({ where: { id, isDemo: true } });
      return row ? toUser(row) : null;
    },
    async listDemoUsers() {
      const rows = await prisma.user.findMany({
        where: { isDemo: true },
        orderBy: [{ role: 'asc' }, { name: 'asc' }],
      });
      return rows.map(toUser);
    },
    async findCredentials(email) {
      const row = await prisma.user.findUnique({ where: { email } });
      if (!row) return null;
      return {
        user: toUser(row),
        passwordHash: row.passwordHash,
        inviteCodeHash: row.inviteCodeHash,
        inviteExpiresAt: row.inviteExpiresAt,
      };
    },
    async emailExists(email) {
      return (await prisma.user.count({ where: { email } })) > 0;
    },
    async createStudent(data) {
      return toUser(await prisma.user.create({ data: { ...data, role: 'student' } }));
    },
    async createTeacher(data) {
      const row = await prisma.user.create({
        data: { ...data, role: 'teacher' },
        select: teacherSelect,
      });
      return toTeacherSummary(row);
    },
    async setInvite(userId, inviteCodeHash, inviteExpiresAt) {
      await prisma.user.update({
        where: { id: userId },
        data: { inviteCodeHash, inviteExpiresAt },
      });
    },
    async activate(userId, passwordHash) {
      await prisma.user.update({
        where: { id: userId },
        data: { passwordHash, inviteCodeHash: null, inviteExpiresAt: null },
      });
    },
    async listTeachers() {
      const rows = await prisma.user.findMany({
        where: { role: 'teacher' },
        select: teacherSelect,
        orderBy: { name: 'asc' },
      });
      return rows.map(toTeacherSummary);
    },
    async findTeacher(id) {
      const row = await prisma.user.findFirst({
        where: { id, role: 'teacher' },
        select: teacherSelect,
      });
      return row ? toTeacherSummary(row) : null;
    },
  };
}
