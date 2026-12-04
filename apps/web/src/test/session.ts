import type { User } from '@staimme/shared';
import { useAuthStore } from '../stores/auth';

export const STUDENT: User = {
  id: 'u-aluno',
  name: 'Lucas Ferreira',
  email: 'lucas@x.br',
  role: 'student',
  institution: 'IFPE_Garanhuns',
  course: 'ADS',
  period: 3,
};

export const TEACHER: User = {
  id: 'u-prof',
  name: 'Profa. Ana Lima',
  email: 'ana@x.br',
  role: 'teacher',
  institution: 'IFPE_Garanhuns',
};

export function signInAs(user: User | null) {
  useAuthStore.setState(user ? { token: 'token-de-teste', user } : { token: null, user: null });
}
