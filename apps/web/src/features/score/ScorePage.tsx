import { useState } from 'react';
import { Link } from 'react-router';
import { formatBRL, monthKey } from '@staimme/shared';
import { Card } from '../../components/ui';
import { PageHeader, Stat } from '../../components/layout/PageHeader';
import { BackLink } from '../../components/layout/BackLink';
import { cn } from '../../lib/cn';
import { useMyScore } from './api';
import { MonthPicker } from './MonthPicker';
import { ScoreParts, scoreTone, TierScale } from './ScoreBreakdown';

const STATUS = {
  pending: 'aguardando a secretaria',
  approved: 'aprovado pela secretaria',
  rejected: 'não aprovado pela secretaria',
} as const;

export function ScorePage() {
  const [month, setMonth] = useState(monthKey());
  const { data: s, isPending, error } = useMyScore(month);

  return (
    <div className="flex flex-col gap-6">
      <div className="pt-4">
        <BackLink to="/professor" label="Voltar à caixa de entrada" />
      </div>
      <PageHeader
        title="Meu desempenho"
        subtitle="Score mensal de 0 a 1000 e a proposta de bônus que ele gera."
        actions={<MonthPicker month={month} onChange={setMonth} />}
      />

      {isPending && <p className="text-fg-muted">Carregando…</p>}
      {error && <p className="text-danger">{error.message}</p>}

      {s && (
        <>
          <Card className="flex flex-col gap-8">
            <div className="grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-4">
              <Stat value={s.score.toFixed(0)} label="score do mês" tone={scoreTone(s.score)} />
              <Stat value={s.tier} label="faixa" />
              <Stat
                value={formatBRL(s.amountCents)}
                label={s.proposalStatus ? `bônus ${STATUS[s.proposalStatus]}` : 'bônus proposto'}
              />
              <Stat value={`${s.evaluated}/${s.conversations}`} label="atendimentos avaliados" />
            </div>
            <ScoreParts score={s} />
            <p className="text-sm text-fg-subtle">
              Score = IA × 4 + pontualidade × 3 + avaliação dos alunos × 3. Pontualidade é 100 até
              24h para a primeira resposta e cai até zero em 72h. Sem avaliações de alunos no mês, o
              componente fica neutro em 70.
            </p>
            <TierScale score={s.score} />
          </Card>

          <Card className="flex flex-col gap-2">
            <h2 className="font-display text-lg font-medium">Atendimentos do mês</h2>
            {!s.items.length && (
              <p className="py-6 text-sm text-fg-muted">Nenhum atendimento encerrado neste mês.</p>
            )}
            <ul className="flex flex-col gap-2.5">
              {s.items.map((i) => (
                <li
                  key={i.conversationId}
                  className="flex flex-col gap-1.5 rounded-xl border border-ink/10 bg-white/80 px-4 py-3.5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <Link
                      to={`/chamados/${i.conversationId}`}
                      className="font-semibold hover:text-leaf"
                    >
                      {i.suggestedTopic}
                    </Link>
                    <span
                      className={cn(
                        'font-display text-lg tabular-nums',
                        i.aiScore === null && 'text-fg-subtle',
                      )}
                    >
                      {i.aiScore?.toFixed(0) ?? '—'}
                    </span>
                  </div>
                  <p className="text-sm text-fg-muted">
                    {i.discipline} · 1ª resposta em{' '}
                    {i.responseHours === null ? '—' : `${i.responseHours.toFixed(1)}h`} ·{' '}
                    {i.rating ? `${i.rating}★ do aluno` : 'sem avaliação do aluno'}
                  </p>
                  {i.rationale && <p className="text-sm text-fg-muted">{i.rationale}</p>}
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </div>
  );
}
