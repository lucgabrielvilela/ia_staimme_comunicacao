import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

const variants = {
  /** Cards e painéis transparentes. */
  panel: 'bg-white/10 backdrop-blur-md border border-white/15 shadow-xl rounded-2xl',
  /** Caixa de entrada / chat ativo. */
  chat: 'bg-slate-900/60 backdrop-blur-lg border border-slate-700/50 rounded-xl',
} as const;

export interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: keyof typeof variants;
}

export function GlassCard({ variant = 'panel', className, ...props }: GlassCardProps) {
  return <div className={cn(variants[variant], 'p-6', className)} {...props} />;
}
