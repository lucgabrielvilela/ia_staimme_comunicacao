import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateDisciplineRequest,
  CreateTeacherRequest,
  DisciplineWithTeacher,
  TeacherInvite,
  TeacherSummary,
} from '@staimme/shared';
import { api } from '../../lib/api';

const keys = {
  teachers: ['secretaria', 'teachers'] as const,
  disciplines: ['secretaria', 'disciplines'] as const,
};

export function useTeachers() {
  return useQuery({
    queryKey: keys.teachers,
    queryFn: () => api<TeacherSummary[]>('/secretaria/teachers'),
  });
}

export function useDisciplines() {
  return useQuery({
    queryKey: keys.disciplines,
    queryFn: () => api<DisciplineWithTeacher[]>('/secretaria/disciplines'),
  });
}

/** Professores e disciplinas dependem um do outro (contagem e nomes): invalida os dois. */
function useInvalidateAll() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: ['secretaria'] });
}

export function useCreateTeacher() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: (body: CreateTeacherRequest) =>
      api<TeacherInvite>('/secretaria/teachers', { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: invalidate,
  });
}

export function useRenewInvite() {
  return useMutation({
    mutationFn: (teacherId: string) =>
      api<TeacherInvite>(`/secretaria/teachers/${teacherId}/invite`, { method: 'POST' }),
  });
}

export function useCreateDiscipline() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: (body: CreateDisciplineRequest) =>
      api<DisciplineWithTeacher>('/secretaria/disciplines', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: invalidate,
  });
}

export function useUpdateDiscipline() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: ({ id, teacherId }: { id: string; teacherId: string }) =>
      api<DisciplineWithTeacher>(`/secretaria/disciplines/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ teacherId }),
      }),
    onSuccess: invalidate,
  });
}

export function useDeleteDiscipline() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: (id: string) => api<null>(`/secretaria/disciplines/${id}`, { method: 'DELETE' }),
    onSuccess: invalidate,
  });
}
