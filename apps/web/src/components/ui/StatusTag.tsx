import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

/** Cor do ponto luminoso à esquerda do texto. */
const tones = {
  leaf: 'bg-leaf shadow-[0_0_10px_var(--color-leaf)]',
  sage: 'bg-sage shadow-[0_0_10px_var(--color-sage)]',
  alert: 'bg-alert shadow-[0_0_10px_var(--color-alert)]',
  danger: 'bg-danger shadow-[0_0_10px_var(--color-danger)]',
  muted: 'bg-fg-subtle',
} as const;

export type StatusTone = keyof typeof tones;

export interface StatusTagProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: StatusTone;
}

/** Indicador de status: ponto luminoso + texto, sem moldura. */
export function StatusTag({ tone = 'leaf', className, children, ...props }: StatusTagProps) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-sm text-fg', className)} {...props}>
      <span
        aria-hidden="true"
        data-tone={tone}
        className={cn('size-2 rounded-full', tones[tone])}
      />
      {children}
    </span>
  );
}
