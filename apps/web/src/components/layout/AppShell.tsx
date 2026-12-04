import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { FluidBackground } from './FluidBackground';

export interface AppShellProps {
  /** Menu de navegação do perfil logado. */
  nav?: ReactNode;
  /** Conteúdo à direita do cabeçalho (ex.: usuário logado, ações). */
  headerActions?: ReactNode;
  children: ReactNode;
}

function Wordmark() {
  return (
    <Link
      to="/"
      className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight"
      aria-label="StAimme — início"
    >
      <img src="/logo.png" alt="" width={28} height={28} className="size-7 rounded-[7px]" />
      <span>StAimme</span>
    </Link>
  );
}

export function AppShell({ nav, headerActions, children }: AppShellProps) {
  const { pathname } = useLocation();
  return (
    <div className="relative flex min-h-screen flex-col">
      <FluidBackground />

      <header className="glass glass-strong sticky top-0 z-20 rounded-none border-x-0 border-t-0">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Wordmark />
            {nav && <div className="hidden md:block">{nav}</div>}
          </div>
          {headerActions && <div className="flex items-center gap-3">{headerActions}</div>}
        </div>
        {/* No celular o menu desce para uma segunda linha. */}
        {nav && <div className="overflow-x-auto px-3 pb-2 md:hidden">{nav}</div>}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div key={pathname} className="animate-fade-up">
          {children}
        </div>
      </main>

      <footer className="py-8 text-center text-sm text-fg-muted">
        IFPE — Campus Garanhuns · Lucas Vilela
      </footer>
    </div>
  );
}
