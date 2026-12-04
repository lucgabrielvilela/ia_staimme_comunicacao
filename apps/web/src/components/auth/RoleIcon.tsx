import type { UserRole } from '@staimme/shared';
import { BookOpen, Briefcase, GraduationCap, type LucideProps } from 'lucide-react';

const ICONS = { student: GraduationCap, teacher: BookOpen, rh: Briefcase } as const;

export function RoleIcon({ role, ...props }: { role: UserRole } & LucideProps) {
  const Icon = ICONS[role];
  return <Icon aria-hidden="true" {...props} />;
}
