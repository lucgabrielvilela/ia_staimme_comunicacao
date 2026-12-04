import { useEffect, useState } from 'react';
import type { ConversationDetail } from '@staimme/shared';
import { RotateCw, Sparkles } from 'lucide-react';
import { Button } from '../../components/ui';
import { cn } from '../../lib/cn';
import { useRetryEvaluation } from './api';

const CRITERIA = [
  ['relevance', 'Relevância', '30%'],
  ['clarity', 'Clareza', '25%'],
  ['helpfulness', 'Utilidade', '30%'],
  ['cordiality', 'Cordialidade', '15%'],
] as const;

const PROVIDERS = {
  gemini: 'Gemini',
  mock: 'avaliador local',
  conduct: 'regra de conduta',
} as const;

function verdict(score: number, conduct: boolean) {
  if (conduct) return 'Zerado pela regra de conduta';
  if (score >= 85) return 'Excelente atendimento';
  if (score >= 70) return 'Bom atendimento';
  if (score >= 50) return 'Pode melhorar';
  return 'Abaixo do esperado';
}

/** Conta de 0 até o valor; sem animação quando o sistema pede menos movimento. */
function useCountUp(target: number, duration = 1100) {
  const reduced =
    typeof window.matchMedia !== 'function' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [value, setValue] = useState(reduced ? target : 0);

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      setValue(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration, reduced]);

  return reduced ? target : value;
}

/** Anel de progresso com a nota no centro. */
function ScoreRing({ score, low }: { score: number; low: boolean }) {
  const shown = useCountUp(score);
  const radius = 54;
  const length = 2 * Math.PI * radius;
  return (
    <div className="relative size-36 shrink-0">
      <svg viewBox="0 0 128 128" className="size-full -rotate-90">
        <defs>
          <linearGradient id="ai-ring" x1="0" y1="0" x2="1" y2="1">
            {/* No escuro o anel vai do verde médio ao claro, como um brilho; no claro, do claro ao escuro. */}
            <stop
              offset="0%"
              className={
                low ? '[stop-color:#e58a7c]' : '[stop-color:#a7d18f] dark:[stop-color:#5fae4e]'
              }
            />
            <stop
              offset="100%"
              className={
                low
                  ? '[stop-color:#c0392b] dark:[stop-color:#f0a094]'
                  : '[stop-color:#3f772f] dark:[stop-color:#bfe8ad]'
              }
            />
          </linearGradient>
        </defs>
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          className="stroke-white/65 dark:stroke-white/[0.07]"
          strokeWidth="10"
        />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="url(#ai-ring)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - score / 100)}
          className="animate-ring"
          style={{ '--ring-length': `${length}` } as React.CSSProperties}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={cn(
            'font-display text-4xl font-semibold tabular-nums',
            low ? 'text-danger' : 'text-[#2f5d24] dark:text-fg',
          )}
        >
          {shown.toFixed(1)}
        </span>
        <span className="text-xs text-fg-muted">de 100</span>
      </div>
    </div>
  );
}

/** Estado de espera: luzes verdes girando enquanto a IA lê o atendimento. */
function Thinking() {
  return (
    <div className="flex flex-col items-center gap-5 py-6 sm:flex-row sm:py-2">
      <div aria-hidden="true" className="relative size-28 shrink-0">
        <div className="absolute inset-2 animate-[spin_6s_linear_infinite] rounded-full bg-[conic-gradient(from_0deg,#7fb069,#cbe9be,#dfe9a8,#7fb069)] opacity-95 blur-lg" />
        <div className="absolute inset-6 animate-[spin_4s_linear_infinite_reverse] rounded-full bg-[conic-gradient(from_90deg,#3f772f,#a7d18f,#3f772f)] opacity-85 blur-sm" />
        <div className="absolute inset-9 flex items-center justify-center rounded-full bg-pane/70 backdrop-blur">
          <Sparkles className="size-5 animate-twinkle text-leaf" />
        </div>
      </div>
      <div className="flex w-full flex-col gap-3">
        <p className="text-center font-medium sm:text-left">A IA está lendo o atendimento…</p>
        {[80, 65, 72, 55].map((w, i) => (
          <div
            key={i}
            className="h-2 animate-shimmer rounded-full bg-[linear-gradient(90deg,rgb(255_255_255/0.5),rgb(127_176_105/0.45),rgb(255_255_255/0.5))] dark:bg-[linear-gradient(90deg,rgb(255_255_255/0.05),rgb(140_194_122/0.4),rgb(255_255_255/0.05))] bg-[length:200%_100%]"
            style={{ width: `${w}%`, animationDelay: `${i * 120}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

export function EvaluationCard({ conversation }: { conversation: ConversationDetail }) {
  const retry = useRetryEvaluation(conversation.id);
  const e = conversation.evaluation;
  if (!e) return null;
  const done = e.status === 'done' && e.criteria && e.aiScore !== null;
  const score = e.aiScore ?? 0;
  const conduct = e.provider === 'conduct';
  const low = score < 50;

  return (
    <section
      aria-live="polite"
      className="relative isolate overflow-hidden rounded-[1.75rem] border border-white/70 bg-gradient-to-br from-[#e4efdb]/85 via-[#d3e5c4]/75 to-[#ecf0d6]/85 p-6 shadow-[0_24px_50px_-28px_rgb(38_77_29/0.55)] dark:border-white/[0.08] dark:from-[#1e2421] dark:via-[#1a1f1c] dark:to-[#1d2220] dark:shadow-[0_24px_50px_-24px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.06)] backdrop-blur-xl sm:p-7"
    >
      {/* Luzes suaves que se movem por trás do vidro. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="absolute -top-16 -left-10 size-56 animate-drift rounded-full bg-leaf-soft/30 blur-3xl dark:bg-leaf/[0.08]" />
        <div className="absolute -right-10 -bottom-20 size-64 animate-drift rounded-full bg-cream/60 blur-3xl [animation-delay:-15s] dark:bg-leaf/[0.04]" />
      </div>

      <div className="mb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-full bg-pane/70 shadow-sm dark:bg-white/[0.06]">
            <Sparkles
              className={cn(
                'size-[18px] text-leaf',
                done ? 'animate-twinkle-once' : 'animate-twinkle',
              )}
            />
          </span>
          <h2 className="font-display text-lg font-semibold">Avaliação da IA</h2>
        </div>
        {e.provider && done && (
          <span className="rounded-full bg-pane/55 px-3 py-1 text-xs text-fg-muted dark:bg-white/[0.06]">
            {PROVIDERS[e.provider]}
          </span>
        )}
      </div>

      {e.status === 'pending' && <Thinking />}
      {e.status === 'failed' && (
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-fg-muted">
            A IA não conseguiu avaliar este atendimento agora.
            {retry.error && <span className="block text-danger">{retry.error.message}</span>}
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="shrink-0"
            loading={retry.isPending}
            onClick={() => retry.mutate()}
          >
            {!retry.isPending && <RotateCw className="size-4" aria-hidden="true" />}
            Tentar novamente
          </Button>
        </div>
      )}

      {done && (
        <div className="grid animate-fade-up items-center gap-6 sm:grid-cols-[auto_minmax(0,1fr)]">
          <div className="flex flex-col items-center gap-2">
            <ScoreRing score={score} low={low} />
            <span
              className={cn(
                'text-sm font-medium',
                low ? 'text-danger' : 'text-[#2f5d24] dark:text-leaf',
              )}
            >
              {verdict(score, conduct)}
            </span>
          </div>

          <div className="flex flex-col gap-4">
            <dl className="grid gap-x-5 gap-y-3 sm:grid-cols-2">
              {CRITERIA.map(([key, label, weight], i) => (
                <div key={key} className="flex flex-col gap-1.5">
                  <dt className="flex justify-between text-sm">
                    <span>
                      {label} <span className="text-xs text-fg-muted">· {weight}</span>
                    </span>
                    <span className="font-semibold tabular-nums">{e.criteria![key]}</span>
                  </dt>
                  <dd className="h-2 overflow-hidden rounded-full bg-pane/65 dark:bg-white/[0.07]">
                    <div
                      className={cn(
                        'h-full origin-left animate-grow rounded-full',
                        low
                          ? 'bg-gradient-to-r from-[#e58a7c] to-danger'
                          : 'bg-gradient-to-r from-[#a7d18f] to-[#3f772f] dark:from-[#5fae4e] dark:to-[#bfe8ad]',
                      )}
                      style={{
                        width: `${e.criteria![key]}%`,
                        animationDelay: `${300 + i * 120}ms`,
                      }}
                    />
                  </dd>
                </div>
              ))}
            </dl>
            {e.rationale && (
              <p className="rounded-2xl border border-white/70 bg-pane/55 px-4 py-3 dark:border-white/[0.06] dark:bg-white/[0.035] text-sm leading-relaxed text-fg">
                {e.rationale}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
