import { Link } from 'react-router';
import { ISSUE_CATEGORIES, type ConversationSummary } from '@staimme/shared';
import { ChevronRight } from 'lucide-react';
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
      <p className="rounded-xl border border-dashed border-ink/15 px-4 py-8 text-center text-fg-muted">
        {empty}
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2.5">
      {conversations.map((c) => (
        <li key={c.id}>
          <Link
            to={`/chamados/${c.id}`}
            className="group flex items-center gap-4 rounded-xl border border-ink/10 bg-white/80 px-4 py-3.5 shadow-[0_1px_2px_rgb(28_42_32/0.05)] transition-all hover:border-leaf/40 hover:bg-white hover:shadow-md"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-start justify-between gap-4">
                <p className="font-semibold text-fg">{c.suggestedTopic}</p>
                <span className="shrink-0 text-sm text-fg-muted">
                  {timeAgo(c.lastMessage?.createdAt ?? c.createdAt)}
                </span>
              </div>
              <p className="text-sm text-fg-muted">
                <span className="font-medium text-fg">{c.discipline.name}</span>
                {' · '}
                {show === 'teacher' ? c.teacher.name : `${c.student.name} (${c.classGroup})`}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                <ConversationStatus conversation={c} />
                <span className="rounded-md bg-ink/[0.06] px-2 py-0.5 text-xs font-medium text-fg-muted">
                  {ISSUE_CATEGORIES[c.category].label}
                </span>
              </div>
            </div>
            <ChevronRight
              className="size-4 shrink-0 text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-leaf"
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
