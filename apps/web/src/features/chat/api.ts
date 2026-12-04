import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  ConversationDetail,
  ConversationSummary,
  CreateConversationRequest,
  FeedbackRequest,
} from '@staimme/shared';
import { api } from '../../lib/api';

export function useConversations() {
  return useQuery({
    queryKey: ['conversations'],
    queryFn: () => api<ConversationSummary[]>('/conversations'),
    refetchInterval: 15_000,
  });
}

/** Sem WebSocket: o chat atualiza a cada poucos segundos enquanto está aberto. */
export function useConversation(id: string) {
  return useQuery({
    queryKey: ['conversations', id],
    queryFn: () => api<ConversationDetail>(`/conversations/${id}`),
    refetchInterval: (query) => {
      const data = query.state.data;
      if (!data) return false;
      // Depois de encerrado, só atualiza enquanto a avaliação de IA não termina.
      if (data.status === 'closed') return data.evaluation?.status === 'pending' ? 3_000 : false;
      return 5_000;
    },
  });
}

function useUpdateConversation() {
  const client = useQueryClient();
  return (detail: ConversationDetail) => {
    client.setQueryData(['conversations', detail.id], detail);
    void client.invalidateQueries({ queryKey: ['conversations'], exact: true });
  };
}

export function useCreateConversation() {
  const update = useUpdateConversation();
  return useMutation({
    mutationFn: (body: CreateConversationRequest) =>
      api<ConversationDetail>('/conversations', { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: update,
  });
}

export function useSendMessage(id: string) {
  const update = useUpdateConversation();
  return useMutation({
    mutationFn: (content: string) =>
      api<ConversationDetail>(`/conversations/${id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ content }),
      }),
    onSuccess: update,
  });
}

export function useCloseConversation(id: string) {
  const update = useUpdateConversation();
  return useMutation({
    mutationFn: () => api<ConversationDetail>(`/conversations/${id}/close`, { method: 'POST' }),
    onSuccess: update,
  });
}

export function useRetryEvaluation(id: string) {
  const update = useUpdateConversation();
  return useMutation({
    mutationFn: () =>
      api<ConversationDetail>(`/conversations/${id}/evaluation/retry`, { method: 'POST' }),
    onSuccess: update,
  });
}

export function useSendFeedback(id: string) {
  const update = useUpdateConversation();
  return useMutation({
    mutationFn: (body: FeedbackRequest) =>
      api<ConversationDetail>(`/conversations/${id}/feedback`, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: update,
  });
}
