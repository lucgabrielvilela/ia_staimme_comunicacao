import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

/** Cor do ponto luminoso à esquerda do texto. */
const tones = {
  leaf: 'bg-leaf',
  sage: 'bg-sage',
  alert: 'bg-alert',
  danger: 'bg-danger',
  muted: 'bg-fg-subtle',
} as const;

export type StatusTone = keyof typeof tones;

export interface StatusTagProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: StatusTone;
}

/** Indicador de status: ponto luminoso + texto, sem moldura. */
export function StatusTag({ tone = 'leaf', className, children, ...props }: StatusTagProps) {
  return (
    <span
      className={cn('inline-flex items-center gap-2 text-sm font-medium text-fg', className)}
      {...props}
    >
      <span
        aria-hidden="true"
        data-tone={tone}
        className={cn('size-2 rounded-full', tones[tone])}
      />
      {children}
    </span>
  );
}
