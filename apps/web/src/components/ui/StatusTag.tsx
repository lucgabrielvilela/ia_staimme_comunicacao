import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

/** Cor do marcador quadrado à esquerda do texto. */
const tones = {
  leaf: 'bg-leaf',
  ink: 'bg-ink',
  alert: 'bg-alert',
  danger: 'bg-danger',
  muted: 'bg-line',
} as const;

export type StatusTone = keyof typeof tones;

export interface StatusTagProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: StatusTone;
}

/** Indicador de status: marcador quadrado + texto em caixa alta, sem moldura. */
export function StatusTag({ tone = 'leaf', className, children, ...props }: StatusTagProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.08em] text-ink uppercase',
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" data-tone={tone} className={cn('size-2', tones[tone])} />
      {children}
    </span>
  );
}
