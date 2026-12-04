import { Link } from 'react-router';
import { ISSUE_CATEGORIES, type ConversationSummary } from '@staimme/shared';
import { timeAgo } from '../../lib/format';
import { ConversationStatus } from './ConversationStatus';

export function ConversationList({
  conversations,
  show,
  empty,
}: {
  conversations: ConversationSummary[];
  /** Quem aparece como "outra pessoa" na linha. */
  show: 'teacher' | 'student';
  empty: string;
}) {
  if (!conversations.length) {
    return (
      <p className="rounded-xl bg-white/[0.03] px-4 py-8 text-center text-sm text-fg-muted">
        {empty}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-white/[0.06]">
      {conversations.map((c) => (
        <li key={c.id}>
          <Link
            to={`/chamados/${c.id}`}
            className="-mx-3 flex flex-col gap-1.5 rounded-xl px-3 py-3.5 transition-colors hover:bg-white/[0.04]"
          >
            <div className="flex items-start justify-between gap-4">
              <p className="font-medium">{c.suggestedTopic}</p>
              <span className="shrink-0 text-xs text-fg-subtle">
                {timeAgo(c.lastMessage?.createdAt ?? c.createdAt)}
              </span>
            </div>
            <p className="text-sm text-fg-muted">
              {c.discipline.name} ·{' '}
              {show === 'teacher' ? c.teacher.name : `${c.student.name} (${c.classGroup})`}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <ConversationStatus conversation={c} />
              <span className="text-xs text-fg-subtle">{ISSUE_CATEGORIES[c.category].label}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
