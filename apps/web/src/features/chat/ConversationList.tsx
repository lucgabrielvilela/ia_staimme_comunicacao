import { Link } from 'react-router';
import { ISSUE_CATEGORIES, slaStatus, type ConversationSummary } from '@staimme/shared';
import { cn } from '../../lib/cn';
import { ChevronRight } from 'lucide-react';
import { timeAgo } from '../../lib/format';
import { ConversationStatus } from './ConversationStatus';

/** Mesmas cores do status (ConversationStatus), para aluno e professor. */
const TONES = {
  closed:
    'border-ink/[0.06] bg-ink/[0.03] opacity-75 hover:opacity-100 dark:border-white/[0.04] dark:bg-transparent dark:opacity-55',
  overdue: 'border-danger/30 border-l-4 border-l-danger bg-danger/[0.06] dark:bg-danger/[0.08]',
  answered:
    'border-leaf/30 border-l-4 border-l-leaf bg-mint/50 dark:border-leaf/20 dark:bg-leaf/[0.07]',
  waiting:
    'border-alert/25 border-l-4 border-l-alert/70 bg-cream/40 dark:border-alert/20 dark:border-l-alert dark:bg-alert/[0.07]',
};

function tone(c: ConversationSummary) {
  if (c.status === 'closed') return TONES.closed;
  if (c.status === 'answered') return TONES.answered;
  return slaStatus(c.createdAt, c.firstResponseAt) === 'overdue' ? TONES.overdue : TONES.waiting;
}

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
      {conversations.map((c, i) => (
        <li
          key={c.id}
          className="animate-fade-up"
          style={{ animationDelay: `${Math.min(i, 10) * 35}ms` }}
        >
          <Link
            to={`/chamados/${c.id}`}
            className={cn(
              'group flex items-center gap-4 rounded-xl border px-4 py-3.5 shadow-[0_1px_2px_rgb(28_42_32/0.05)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.995]',
              tone(c),
            )}
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-start justify-between gap-4">
                <p className="font-semibold text-fg">{c.suggestedTopic}</p>
                <span className="shrink-0 text-xs text-fg-muted sm:text-sm">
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
