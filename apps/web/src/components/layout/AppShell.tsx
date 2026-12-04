import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { FluidBackground } from './FluidBackground';

export interface AppShellProps {
  /** Conteúdo à direita do cabeçalho (ex.: usuário logado, ações). */
  headerActions?: ReactNode;
  children: ReactNode;
}

function Wordmark() {
  return (
    <Link
      to="/"
      className="font-display text-xl font-semibold tracking-tight"
      aria-label="StAimme — início"
    >
      St<span className="text-leaf">A</span>imme
    </Link>
  );
}

export function AppShell({ headerActions, children }: AppShellProps) {
  const { pathname } = useLocation();
  return (
    <div className="relative flex min-h-screen flex-col">
      <FluidBackground />

      <header className="glass glass-strong sticky top-0 z-20 rounded-none border-x-0 border-t-0">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Wordmark />
            <span className="hidden h-5 w-px bg-ink/10 md:block" aria-hidden="true" />
            <span className="hidden text-sm text-fg-muted md:inline">IFPE — Campus Garanhuns</span>
          </div>
          {headerActions && <div className="flex items-center gap-3">{headerActions}</div>}
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div key={pathname} className="animate-fade-up">
          {children}
        </div>
      </main>

      <footer className="py-8 text-center text-sm text-fg-subtle">Lucas Vilela</footer>
    </div>
  );
}
