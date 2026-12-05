import type { User } from '@staimme/shared';
import { useAuthStore } from '../stores/auth';

export const STUDENT: User = {
  id: 'u-aluno',
  name: 'Lucas Ferreira',
  email: 'lucas@x.br',
  role: 'student',
  institution: 'faculdade',
  course: 'CienciaComputacao',
  period: 3,
};

export const TEACHER: User = {
  id: 'u-prof',
  name: 'Profa. Ana Lima',
  email: 'ana@x.br',
  role: 'teacher',
  institution: 'faculdade',
};

export function signInAs(user: User | null) {
  useAuthStore.setState(user ? { token: 'token-de-teste', user } : { token: null, user: null });
}
