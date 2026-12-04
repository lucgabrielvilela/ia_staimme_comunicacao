import { useState } from 'react';
import { Link } from 'react-router';
import { formatBRL, monthKey, type TeacherScore } from '@staimme/shared';
import { Download, Settings2 } from 'lucide-react';
import { Button, Card, Input, StatusTag } from '../../components/ui';
import { PageHeader, Stat } from '../../components/layout/PageHeader';
import { secondaryLink } from '../../components/ui/Button';
import { downloadBonusCsv, useBonus, useReviewBonus } from '../score/api';
import { MonthPicker } from '../score/MonthPicker';
import { ScoreParts, scoreTone } from '../score/ScoreBreakdown';

function Review({ row, month }: { row: TeacherScore; month: string }) {
  const review = useReviewBonus(month);
  const [comment, setComment] = useState(row.proposal?.comment ?? '');

  return (
    <div className="flex animate-fade-up flex-col gap-4 border-t border-ink/[0.06] pt-4">
      <ScoreParts score={row} />
      <p className="text-sm text-fg-muted">
        {row.conversations} atendimentos encerrados · {row.evaluated} avaliados pela IA ·{' '}
        {row.rated} avaliados por alunos
      </p>
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-60 flex-1">
          <Input
            aria-label="Comentário"
            placeholder="Comentário (opcional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>
        <Button
          variant="secondary"
          loading={review.isPending && review.variables?.status === 'rejected'}
          onClick={() => review.mutate({ teacherId: row.teacher.id, status: 'rejected', comment })}
        >
          Rejeitar
        </Button>
        <Button
          loading={review.isPending && review.variables?.status === 'approved'}
          onClick={() => review.mutate({ teacherId: row.teacher.id, status: 'approved', comment })}
        >
          Aprovar
        </Button>
      </div>
    </div>
  );
}

const STATUS = {
  approved: <StatusTag tone="leaf">Aprovado</StatusTag>,
  rejected: <StatusTag tone="danger">Rejeitado</StatusTag>,
  pending: <StatusTag tone="alert">Pendente</StatusTag>,
};

export function BonusPage() {
  const [month, setMonth] = useState(monthKey());
  const [openId, setOpenId] = useState<string | null>(null);
  const { data, isPending, error } = useBonus(month);
  const [exportError, setExportError] = useState('');

  const total =
    data?.filter((r) => r.proposal?.status === 'approved').reduce((s, r) => s + r.amountCents, 0) ??
    0;
  const pending = data?.filter((r) => !r.proposal && r.amountCents > 0).length ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Bônus dos professores"
        subtitle="Ranking do mês pelo score de atendimento. Revise cada proposta antes de exportar."
        actions={
          <Link to="/secretaria/gestao" className={secondaryLink}>
            <Settings2 className="size-4" aria-hidden="true" /> Turmas e professores
          </Link>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <MonthPicker month={month} onChange={setMonth} />
        <Button
          variant="secondary"
          onClick={() => downloadBonusCsv(month).catch((e: Error) => setExportError(e.message))}
        >
          <Download className="size-4" aria-hidden="true" /> Exportar CSV
        </Button>
      </div>
      {exportError && <p className="text-sm text-danger">{exportError}</p>}

      {data && (
        <Card className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
          <Stat value={data.length} label="professores" />
          <Stat
            value={pending}
            label="propostas com bônus a revisar"
            tone={pending ? 'text-alert' : undefined}
          />
          <Stat value={formatBRL(total)} label="total aprovado" tone="text-leaf" />
        </Card>
      )}

      {isPending && <p className="text-fg-muted">Carregando…</p>}
      {error && <p className="text-danger">{error.message}</p>}

      <ol className="flex flex-col gap-3">
        {data?.map((row, index) => (
          <li
            key={row.teacher.id}
            className="animate-fade-up"
            style={{ animationDelay: `${Math.min(index, 10) * 35}ms` }}
          >
            <Card className="flex flex-col gap-4 p-5">
              <button
                type="button"
                aria-expanded={openId === row.teacher.id}
                onClick={() => setOpenId(openId === row.teacher.id ? null : row.teacher.id)}
                className="grid grid-cols-[2rem_1fr_auto] items-center gap-4 text-left sm:grid-cols-[2rem_1fr_6rem_7rem_7rem]"
              >
                <span className="text-sm text-fg-subtle tabular-nums">{index + 1}º</span>
                <span>
                  <span className="block font-medium">{row.teacher.name}</span>
                  <span className="text-xs text-fg-muted">{row.tier}</span>
                </span>
                <span className={`font-display text-2xl tabular-nums ${scoreTone(row.score)}`}>
                  {row.score.toFixed(0)}
                </span>
                <span className="hidden tabular-nums sm:block">{formatBRL(row.amountCents)}</span>
                <span className="hidden sm:block">
                  {row.proposal ? STATUS[row.proposal.status] : STATUS.pending}
                </span>
              </button>
              {openId === row.teacher.id && <Review row={row} month={month} />}
            </Card>
          </li>
        ))}
      </ol>
    </div>
  );
}
