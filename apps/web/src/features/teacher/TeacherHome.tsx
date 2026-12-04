import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  formatBRL,
  ISSUE_CATEGORIES,
  ISSUE_CATEGORY_TYPES,
  monthKey,
  slaStatus,
  type ConversationSummary,
} from '@staimme/shared';
import { ArrowRight } from 'lucide-react';
import { Card, Select } from '../../components/ui';
import { PageHeader, Stat } from '../../components/layout/PageHeader';
import { cn } from '../../lib/cn';
import { firstName } from '../../lib/format';
import { useAuthStore } from '../../stores/auth';
import { useConversations } from '../chat/api';
import { ConversationList } from '../chat/ConversationList';
import { useMyScore } from '../score/api';
import { scoreTone } from '../score/ScoreBreakdown';

const TABS = [
  ['open', 'Em aberto'],
  ['closed', 'Encerrados'],
] as const;

/** Atrasados primeiro, depois os que aguardam resposta, depois o resto. */
function priority(c: ConversationSummary) {
  if (c.status !== 'open') return 2;
  return slaStatus(c.createdAt, c.firstResponseAt) === 'overdue' ? 0 : 1;
}

export function TeacherHome() {
  const user = useAuthStore((s) => s.user)!;
  const { data = [], isPending } = useConversations();
  const score = useMyScore(monthKey());
  const [tab, setTab] = useState<'open' | 'closed'>('open');
  const [classGroup, setClassGroup] = useState('');
  const [category, setCategory] = useState('');

  const open = data.filter((c) => c.status !== 'closed');
  const waiting = open.filter((c) => c.status === 'open');
  const late = waiting.filter((c) => slaStatus(c.createdAt, c.firstResponseAt) === 'overdue');
  const groups = useMemo(
    () => [...new Set(data.map((c) => c.classGroup))].sort((a, b) => a.localeCompare(b)),
    [data],
  );

  const visible = (tab === 'open' ? open : data.filter((c) => c.status === 'closed'))
    .filter(
      (c) => (!classGroup || c.classGroup === classGroup) && (!category || c.category === category),
    )
    .sort((a, b) => priority(a) - priority(b));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Olá, ${firstName(user.name)}`}
        subtitle="Professor · IFPE — Campus Garanhuns"
      />

      <Card className="grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-4">
        <Stat value={waiting.length} label="aguardando resposta" />
        <Stat
          value={late.length}
          label="atrasados (+48h)"
          tone={late.length ? 'text-danger' : undefined}
        />
        <Stat
          value={score.data ? score.data.score.toFixed(0) : '—'}
          label="score do mês"
          tone={score.data && scoreTone(score.data.score)}
        />
        <Link to="/professor/desempenho" className="group flex flex-col gap-1">
          <span className="font-display text-2xl font-semibold tabular-nums sm:text-3xl">
            {score.data ? formatBRL(score.data.amountCents) : '—'}
          </span>
          <span className="flex items-center gap-1 text-sm text-fg-muted group-hover:text-leaf">
            bônus previsto <ArrowRight className="size-3.5" aria-hidden="true" />
          </span>
        </Link>
      </Card>

      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-1" role="tablist">
            {TABS.map(([key, label]) => (
              <button
                key={key}
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={cn(
                  'rounded-lg px-3.5 py-1.5 text-sm transition-colors',
                  tab === key ? 'bg-ink/[0.08] text-fg' : 'text-fg-muted hover:text-fg',
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
            <Select
              aria-label="Turma"
              value={classGroup}
              onChange={(e) => setClassGroup(e.target.value)}
              options={[
                { value: '', label: 'Turmas' },
                ...groups.map((g) => ({ value: g, label: g })),
              ]}
            />
            <Select
              aria-label="Categoria"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={[
                { value: '', label: 'Categorias' },
                ...ISSUE_CATEGORY_TYPES.map((c) => ({
                  value: c,
                  label: ISSUE_CATEGORIES[c].label,
                })),
              ]}
            />
          </div>
        </div>
        {isPending ? (
          <p className="text-sm text-fg-muted">Carregando…</p>
        ) : (
          <ConversationList
            conversations={visible}
            show="student"
            empty={
              tab === 'open'
                ? 'Nenhum chamado em aberto. Tudo em dia.'
                : 'Nenhum chamado encerrado.'
            }
          />
        )}
      </Card>
    </div>
  );
}
