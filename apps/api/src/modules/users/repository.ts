import type { User } from '@staimme/shared';
import type { PrismaClient } from '../../lib/prisma.js';

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  /** Usuários disponíveis no login simulado, ordenados por perfil e nome. */
  listDemoUsers(): Promise<User[]>;
}

type DbUser = Awaited<ReturnType<PrismaClient['user']['findUniqueOrThrow']>>;

export function toUser(row: DbUser): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    institution: 'IFPE_Garanhuns',
    ...(row.course ? { course: row.course } : {}),
    ...(row.period ? { period: row.period } : {}),
  };
}

export function createPrismaUserRepository(prisma: PrismaClient): UserRepository {
  return {
    async findById(id) {
      const row = await prisma.user.findUnique({ where: { id } });
      return row ? toUser(row) : null;
    },
    async listDemoUsers() {
      const rows = await prisma.user.findMany({ orderBy: [{ role: 'asc' }, { name: 'asc' }] });
      return rows.map(toUser);
    },
  };
}
