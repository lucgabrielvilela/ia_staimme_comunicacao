import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

const variants = {
  /** Painel de vidro padrão. */
  glass: 'glass',
  /** Vidro com leve tom verde, para destacar conteúdo. */
  highlight: 'glass bg-leaf/10 border-leaf/25',
  /** Superfície interna, sem desfoque, para agrupar dentro de um painel. */
  inset: 'bg-ink/[0.03] border border-ink/[0.06]',
} as const;

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: keyof typeof variants;
}

export function Card({ variant = 'glass', className, ...props }: CardProps) {
  return (
    <div
      className={cn('rounded-(--radius-panel) p-4 sm:p-6', variants[variant], className)}
      {...props}
    />
  );
}
