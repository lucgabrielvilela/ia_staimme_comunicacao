import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

const tones = {
  cyan: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  emerald: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  amber: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  rose: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
  slate: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
} as const;

export type BadgeTone = keyof typeof tones;

export interface GlassBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function GlassBadge({ tone = 'cyan', className, ...props }: GlassBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
