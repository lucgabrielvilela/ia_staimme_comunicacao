import type { ReactNode } from 'react';
import { Card } from '../../components/ui';

export const linkClass = 'text-sage underline-offset-4 hover:text-leaf hover:underline';

export function AuthCard({
  title,
  description,
  error,
  children,
  footer,
}: {
  title: string;
  description?: string;
  error?: string | null;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Card className="flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-xl font-semibold tracking-tight">{title}</h2>
        {description && <p className="text-sm text-fg-muted">{description}</p>}
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          {error}
        </p>
      )}
      {children}
      {footer && (
        <div className="border-t border-ink/[0.08] pt-3 text-sm text-fg-muted">{footer}</div>
      )}
    </Card>
  );
}
