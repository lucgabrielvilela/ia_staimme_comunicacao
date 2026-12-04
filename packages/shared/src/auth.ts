import { z } from 'zod';
import { COURSES, COURSE_TYPES, USER_ROLES, type UserRole } from './domain.js';
import type { User } from './entities.js';

const email = z.string().trim().toLowerCase().email('E-mail inválido');
const password = z
  .string()
  .min(8, 'A senha precisa de pelo menos 8 caracteres')
  .max(72, 'A senha pode ter no máximo 72 caracteres');
const personName = z.string().trim().min(3, 'Informe o nome completo').max(80);

/** Acesso de demonstração: entra como um usuário do seed, sem senha. */
export const demoLoginSchema = z.object({
  userId: z.string().min(1),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Informe a senha'),
});

/** Cadastro do aluno: ele informa a própria turma (curso + período). */
export const registerStudentSchema = z
  .object({
    name: personName,
    email,
    password,
    course: z.enum(COURSE_TYPES),
    period: z.coerce.number().int().min(1),
  })
  .refine((data) => data.period <= COURSES[data.course].periods, {
    message: 'Período inválido para o curso',
    path: ['period'],
  });

/** Primeiro acesso: o professor usa o código gerado pela secretaria para criar a senha. */
export const activateAccountSchema = z.object({
  email,
  code: z.string().trim().toUpperCase().length(8, 'O código tem 8 caracteres'),
  password,
});

export type DemoLoginRequest = z.infer<typeof demoLoginSchema>;
export type LoginRequest = z.infer<typeof loginSchema>;
export type RegisterStudentRequest = z.infer<typeof registerStudentSchema>;
export type ActivateAccountRequest = z.infer<typeof activateAccountSchema>;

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
