import { slaStatus, type ConversationSummary } from '@staimme/shared';
import { StatusTag } from '../../components/ui';

/** Status do chamado; enquanto aguarda resposta, mostra o prazo (24h/48h). */
export function ConversationStatus({ conversation }: { conversation: ConversationSummary }) {
  if (conversation.status === 'closed') return <StatusTag tone="muted">Encerrado</StatusTag>;
  if (conversation.status === 'answered') return <StatusTag tone="sage">Respondido</StatusTag>;

  const sla = slaStatus(conversation.createdAt, conversation.firstResponseAt);
  if (sla === 'overdue') return <StatusTag tone="danger">Atrasado (+48h)</StatusTag>;
  if (sla === 'warning') return <StatusTag tone="alert">Sem resposta há 24h</StatusTag>;
  return <StatusTag tone="leaf">Aguardando</StatusTag>;
}
