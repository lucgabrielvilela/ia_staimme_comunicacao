import { monthKey } from '@staimme/shared';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { monthLabel } from '../../lib/format';

function shift(month: string, delta: number) {
  const [y, m] = month.split('-').map(Number) as [number, number];
  return monthKey(new Date(y, m - 1 + delta, 1));
}

export function MonthPicker({ month, onChange }: { month: string; onChange: (m: string) => void }) {
  const current = monthKey();
  const button =
    'flex size-9 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-white/[0.06] hover:text-fg disabled:opacity-30';
  return (
    <div className="glass flex items-center gap-1 rounded-xl p-1">
      <button
        type="button"
        className={button}
        aria-label="Mês anterior"
        onClick={() => onChange(shift(month, -1))}
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>
      <span className="min-w-36 text-center text-sm font-medium">{monthLabel(month)}</span>
      <button
        type="button"
        className={button}
        aria-label="Próximo mês"
        disabled={month >= current}
        onClick={() => onChange(shift(month, 1))}
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
