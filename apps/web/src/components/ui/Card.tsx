import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

const variants = {
  /** Superfície padrão: branco com contorno fino. */
  plain: 'bg-white border border-line',
  /** Superfície levemente tingida, para agrupar conteúdo. */
  tinted: 'bg-mint/35 border border-mint',
  /** Destaque com faixa lateral verde. */
  accent: 'bg-white border border-line border-l-4 border-l-leaf',
} as const;

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: keyof typeof variants;
}

export function Card({ variant = 'plain', className, ...props }: CardProps) {
  return <div className={cn('rounded-[4px] p-6', variants[variant], className)} {...props} />;
}
