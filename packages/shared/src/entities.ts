import type { CourseType, INSTITUTION, UserRole } from './domain.js';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  institution: typeof INSTITUTION;
  course?: CourseType;
  period?: number;
}
