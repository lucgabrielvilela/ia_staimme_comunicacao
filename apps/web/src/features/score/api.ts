import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { MyScore, TeacherScore } from '@staimme/shared';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/auth';

export function useMyScore(month: string) {
  return useQuery({
    queryKey: ['me', 'score', month],
    queryFn: () => api<MyScore>(`/me/score?month=${month}`),
  });
}

export function useBonus(month: string) {
  return useQuery({
    queryKey: ['bonus', month],
    queryFn: () => api<TeacherScore[]>(`/secretaria/bonus?month=${month}`),
  });
}

export function useReviewBonus(month: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: { teacherId: string; status: 'approved' | 'rejected'; comment?: string }) =>
      api(`/secretaria/bonus/${body.teacherId}`, {
        method: 'POST',
        body: JSON.stringify({ month, status: body.status, comment: body.comment }),
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['bonus', month] }),
  });
}

/** O CSV precisa do token, então é baixado via fetch e salvo como blob. */
export async function downloadBonusCsv(month: string) {
  const token = useAuthStore.getState().token;
  const res = await fetch(`/api/secretaria/bonus/export?month=${month}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Não foi possível exportar o CSV');
  const url = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement('a'), {
    href: url,
    download: `staimme-bonus-${month}.csv`,
  });
  a.click();
  URL.revokeObjectURL(url);
}
