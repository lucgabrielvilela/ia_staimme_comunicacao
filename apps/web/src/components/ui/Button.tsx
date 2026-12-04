import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

/*
 * Botões "carimbo": contorno sólido e sombra dura deslocada. Ao pressionar,
 * o botão desce até a sombra, dando resposta física ao clique.
 */
const pressable =
  'border-2 shadow-hard hover:-translate-x-px hover:-translate-y-px hover:shadow-[4px_4px_0_0_var(--color-ink)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none';

const variants = {
  primary: cn(pressable, 'border-ink bg-leaf text-ink hover:bg-leaf-strong'),
  secondary: cn(pressable, 'border-ink bg-white text-ink hover:bg-mint'),
  danger: cn(
    pressable,
    'border-danger bg-white text-danger shadow-[3px_3px_0_0_var(--color-danger)] hover:shadow-[4px_4px_0_0_var(--color-danger)]',
  ),
  /** Ação discreta: texto sublinhado, sem caixa. */
  ghost:
    'border-0 px-0 text-ink underline decoration-leaf decoration-2 underline-offset-4 hover:decoration-ink',
} as const;

const sizes = {
  sm: 'h-8 px-3 text-sm gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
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
        'inline-flex items-center justify-center rounded-[3px] font-semibold transition-[transform,box-shadow,background-color] duration-100',
        'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink',
        'disabled:pointer-events-none disabled:opacity-45',
        sizes[size],
        variants[variant],
        className,
      )}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="size-3.5 animate-spin border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
