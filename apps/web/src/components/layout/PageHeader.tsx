import type { ReactNode } from 'react';

/** Título da página com subtítulo e ações à direita. */
export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 pt-6 pb-2">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-fg-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}

/** Número grande com legenda, para os resumos do topo. */
export function Stat({ value, label, tone }: { value: ReactNode; label: string; tone?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span
        className={`font-display text-2xl font-semibold tabular-nums sm:text-3xl ${tone ?? ''}`}
      >
        {value}
      </span>
      <span className="text-sm text-fg-muted">{label}</span>
    </div>
  );
}
