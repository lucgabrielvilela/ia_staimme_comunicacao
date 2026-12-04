import { slaStatus, type ConversationSummary } from '@staimme/shared';
import { StatusTag } from '../../components/ui';
import type { StatusTone } from '../../components/ui/StatusTag';

/** Status do chamado; enquanto aguarda resposta, mostra o prazo (24h/48h). */
export function ConversationStatus({
  conversation,
  className,
}: {
  conversation: ConversationSummary;
  className?: string;
}) {
  const tag = (tone: StatusTone, text: string) => (
    <StatusTag tone={tone} className={className}>
      {text}
    </StatusTag>
  );
  if (conversation.status === 'closed') return tag('muted', 'Encerrado');
  if (conversation.status === 'answered') return tag('sage', 'Respondido');

  const sla = slaStatus(conversation.createdAt, conversation.firstResponseAt);
  if (sla === 'overdue') return tag('danger', 'Atrasado (+48h)');
  if (sla === 'warning') return tag('alert', 'Sem resposta há 24h');
  return tag('leaf', 'Aguardando');
}
