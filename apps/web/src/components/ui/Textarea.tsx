import { useId, type TextareaHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, id, className, ...props }: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label htmlFor={textareaId} className="text-sm text-fg-muted">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        aria-invalid={error ? true : undefined}
        className={cn(
          'min-h-24 resize-y rounded-xl border bg-white/[0.04] px-4 py-3 text-sm text-fg transition-colors',
          'placeholder:text-fg-subtle focus:bg-white/[0.07] focus:ring-2 focus:outline-none',
          error
            ? 'border-danger/50 focus:ring-danger/30'
            : 'border-white/10 hover:border-white/20 focus:border-leaf/50 focus:ring-leaf/25',
          className,
        )}
        {...props}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
