import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

const variants = {
  /** Ação principal: verde sólido com texto escuro. */
  primary: 'bg-leaf text-base hover:bg-leaf-strong shadow-[0_6px_20px_-8px_var(--color-leaf)]',
  /** Ação secundária: vidro. */
  secondary: 'glass text-fg hover:bg-white/10',
  /** Ação discreta: só texto, com fundo ao passar o mouse. */
  ghost: 'text-sage hover:bg-white/[0.06]',
  danger: 'bg-danger/12 text-danger border border-danger/30 hover:bg-danger/20',
} as const;

const sizes = {
  sm: 'h-8 px-3.5 text-sm gap-1.5 rounded-lg',
  md: 'h-10 px-5 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-6 text-base gap-2 rounded-xl',
} as const;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-all duration-150',
        'active:scale-[0.97]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf',
        'disabled:pointer-events-none disabled:opacity-40',
        sizes[size],
        variants[variant],
        className,
      )}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}

const linkBase =
  'inline-flex h-10 items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium transition-all active:scale-[0.97]';

/** Classes para um `<Link>` com cara de botão. */
export const primaryLink = cn(linkBase, variants.primary);
export const secondaryLink = cn(linkBase, variants.secondary);
