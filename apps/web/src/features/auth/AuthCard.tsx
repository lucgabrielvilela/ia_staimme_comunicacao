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
    <Card className="flex flex-col gap-6 p-7">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-2xl font-semibold tracking-tight">{title}</h2>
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
        <div className="border-t border-white/[0.06] pt-5 text-sm text-fg-muted">{footer}</div>
      )}
    </Card>
  );
}
