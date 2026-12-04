import {
  BONUS_TIERS,
  formatBRL,
  SCORE_WEIGHTS,
  type ScoreBreakdown as Breakdown,
} from '@staimme/shared';
import { cn } from '../../lib/cn';

const PARTS = [
  ['ai', 'Nota da IA', SCORE_WEIGHTS.ai],
  ['punctuality', 'Pontualidade', SCORE_WEIGHTS.punctuality],
  ['feedback', 'Avaliação dos alunos', SCORE_WEIGHTS.feedback],
] as const;

export function scoreTone(score: number) {
  if (score >= 900) return 'text-leaf';
  if (score >= 700) return 'text-sage';
  return 'text-fg-muted';
}

/** Mostra a conta do score: cada componente (0–100) vezes o peso. */
export function ScoreParts({ score, compact }: { score: Breakdown; compact?: boolean }) {
  return (
    <dl className={cn('grid gap-4', !compact && 'md:grid-cols-3')}>
      {PARTS.map(([key, label, weight]) => (
        <div key={key} className="flex flex-col gap-2">
          <dt className="flex justify-between text-sm">
            <span className="text-fg-muted">{label}</span>
            <span className="tabular-nums">
              {score[key].toFixed(0)}
              <span className="text-fg-subtle"> × {weight}</span>
            </span>
          </dt>
          <dd className="h-1.5 overflow-hidden rounded-full bg-ink/[0.06]">
            <div
              className="h-full origin-left animate-grow rounded-full bg-leaf"
              style={{ width: `${score[key]}%` }}
            />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Régua das faixas de bônus, destacando a faixa atual. */
export function TierScale({ score }: { score: number }) {
  const tiers = [...BONUS_TIERS].reverse();
  return (
    <ol className="grid grid-cols-4 gap-1.5">
      {tiers.map((t) => {
        const active = t === BONUS_TIERS.find((x) => score >= x.min);
        return (
          <li
            key={t.label}
            className={cn(
              'flex flex-col gap-0.5 rounded-lg border px-3 py-2 text-xs',
              active
                ? 'border-leaf/40 bg-leaf/12 text-fg'
                : 'border-ink/10 bg-white/60 text-fg-muted',
            )}
          >
            <span className="font-medium">{t.label}</span>
            <span>{t.min ? `${t.min}+` : '< 700'}</span>
            <span>{t.amountCents ? formatBRL(t.amountCents) : 'sem bônus'}</span>
          </li>
        );
      })}
    </ol>
  );
}
