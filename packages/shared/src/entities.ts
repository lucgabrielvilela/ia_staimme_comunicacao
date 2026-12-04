import type { CourseType, UserRole } from './domain.js';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  institution: 'IFPE_Garanhuns';
  course?: CourseType;
  period?: number;
}
