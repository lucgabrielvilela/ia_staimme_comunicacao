import type { ReactNode } from 'react';

export interface AppShellProps {
  /** Conteúdo à direita do cabeçalho (ex.: usuário logado, ações). */
  headerActions?: ReactNode;
  children: ReactNode;
}

function Wordmark() {
  return (
    <a href="/" className="group flex items-baseline gap-2" aria-label="StAimme — início">
      <span
        aria-hidden="true"
        className="size-3 translate-y-px bg-leaf transition-transform group-hover:rotate-45"
      />
      <span className="font-display text-2xl font-semibold tracking-tight">StAimme</span>
    </a>
  );
}

export function AppShell({ headerActions, children }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="h-1.5 bg-[linear-gradient(90deg,var(--color-leaf),var(--color-sage),var(--color-mint),var(--color-cream))]" />
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-baseline gap-4">
            <Wordmark />
            <span className="hidden text-xs text-ink-soft sm:inline">IFPE — Campus Garanhuns</span>
          </div>
          {headerActions && <div className="flex items-center gap-3">{headerActions}</div>}
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">{children}</main>

      <footer className="border-t border-line bg-mint/30">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-xs text-ink-soft sm:flex-row sm:justify-between sm:px-6">
          <span>StAimme — comunicação acadêmica</span>
          <span>Projeto de portfólio</span>
        </div>
      </footer>
    </div>
  );
}
