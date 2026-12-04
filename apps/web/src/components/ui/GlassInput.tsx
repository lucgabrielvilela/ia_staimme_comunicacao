import { useId, type InputHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export interface GlassInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function GlassInput({ label, hint, error, id, className, ...props }: GlassInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-slate-200">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'h-10 rounded-lg border bg-white/5 px-3 text-sm text-slate-100 backdrop-blur-sm',
          'placeholder:text-slate-500 transition-colors',
          'focus:outline-none focus:ring-2',
          error
            ? 'border-rose-400/60 focus:ring-rose-400/40'
            : 'border-white/15 focus:border-emerald-400/50 focus:ring-emerald-400/30',
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={`${inputId}-error`} className="text-xs text-rose-300">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${inputId}-hint`} className="text-xs text-slate-400">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
