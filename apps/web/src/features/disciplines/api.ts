import { useQuery } from '@tanstack/react-query';
import type { DisciplineWithTeacher } from '@staimme/shared';
import { api } from '../../lib/api';

/** Disciplinas da turma do aluno ou que o professor leciona. */
export function useMyDisciplines() {
  return useQuery({
    queryKey: ['me', 'disciplines'],
    queryFn: () => api<DisciplineWithTeacher[]>('/me/disciplines'),
  });
}
