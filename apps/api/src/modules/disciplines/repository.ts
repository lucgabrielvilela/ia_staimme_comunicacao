import type { CourseType, DisciplineWithTeacher } from '@staimme/shared';
import type { PrismaClient } from '../../lib/prisma.js';

export interface DisciplineFilter {
  course?: CourseType;
  period?: number;
  teacherId?: string;
}

export interface DisciplineRepository {
  list(filter?: DisciplineFilter): Promise<DisciplineWithTeacher[]>;
  findById(id: string): Promise<DisciplineWithTeacher | null>;
  exists(name: string, classGroup: string): Promise<boolean>;
  create(data: {
    name: string;
    course: CourseType;
    period: number;
    classGroup: string;
    teacherId: string;
  }): Promise<DisciplineWithTeacher>;
  updateTeacher(id: string, teacherId: string): Promise<DisciplineWithTeacher>;
  delete(id: string): Promise<void>;
  hasConversations(id: string): Promise<boolean>;
}

const select = {
  id: true,
  name: true,
  course: true,
  period: true,
  classGroup: true,
  teacher: { select: { id: true, name: true } },
} as const;

export function createPrismaDisciplineRepository(prisma: PrismaClient): DisciplineRepository {
  return {
    list(filter = {}) {
      return prisma.discipline.findMany({
        where: filter,
        select,
        orderBy: [{ course: 'asc' }, { period: 'asc' }, { name: 'asc' }],
      });
    },
    findById(id) {
      return prisma.discipline.findUnique({ where: { id }, select });
    },
    async exists(name, classGroup) {
      return (await prisma.discipline.count({ where: { name, classGroup } })) > 0;
    },
    create(data) {
      return prisma.discipline.create({ data, select });
    },
    updateTeacher(id, teacherId) {
      return prisma.discipline.update({ where: { id }, data: { teacherId }, select });
    },
    async delete(id) {
      await prisma.discipline.delete({ where: { id } });
    },
    async hasConversations(id) {
      return (await prisma.conversation.count({ where: { disciplineId: id } })) > 0;
    },
  };
}
