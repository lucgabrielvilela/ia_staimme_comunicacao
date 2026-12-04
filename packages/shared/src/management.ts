import { z } from 'zod';
import { COURSES, COURSE_TYPES, type CourseType } from './domain.js';

export const createTeacherSchema = z.object({
  name: z.string().trim().min(3, 'Informe o nome completo').max(80),
  email: z.string().trim().toLowerCase().email('E-mail inválido'),
});

export const createDisciplineSchema = z
  .object({
    name: z.string().trim().min(3, 'Informe o nome da disciplina').max(80),
    course: z.enum(COURSE_TYPES),
    period: z.coerce.number().int().min(1),
    teacherId: z.string().min(1, 'Escolha o professor'),
  })
  .refine((data) => data.period <= COURSES[data.course].periods, {
    message: 'Período inválido para o curso',
    path: ['period'],
  });

export const updateDisciplineSchema = z.object({
  teacherId: z.string().min(1, 'Escolha o professor'),
});

export type CreateTeacherRequest = z.infer<typeof createTeacherSchema>;
export type CreateDisciplineRequest = z.infer<typeof createDisciplineSchema>;
export type UpdateDisciplineRequest = z.infer<typeof updateDisciplineSchema>;

export interface TeacherSummary {
  id: string;
  name: string;
  email: string;
  /** Já criou a senha no primeiro acesso. */
  active: boolean;
  disciplineCount: number;
}

/** Resposta ao cadastrar professor ou gerar novo código de primeiro acesso. */
export interface TeacherInvite {
  teacher: TeacherSummary;
  code: string;
  expiresAt: string;
}

export interface DisciplineWithTeacher {
  id: string;
  name: string;
  course: CourseType;
  period: number;
  classGroup: string;
  teacher: { id: string; name: string };
}
