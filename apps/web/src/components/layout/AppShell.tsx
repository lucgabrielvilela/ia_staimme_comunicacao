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
      className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight"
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

      {/* Barra flutuante de vidro, descolada das bordas da tela. */}
      <header className="sticky top-0 z-20 px-3 pt-3 sm:px-6">
        <div className="mx-auto max-w-6xl rounded-[1.5rem] border border-white/80 bg-pane/55 dark:border-white/[0.09] dark:bg-pane/30 dark:shadow-[0_8px_30px_-12px_rgb(0_0_0/0.6),inset_0_1px_0_rgb(255_255_255/0.06)] dark:backdrop-blur-2xl shadow-[0_8px_30px_-12px_rgb(28_42_32/0.25)] ring-1 ring-ink/[0.04] backdrop-blur-xl backdrop-saturate-150 md:rounded-full">
          <div className="flex h-14 items-center justify-between gap-4 pr-2 pl-4 sm:pl-5">
            <div className="flex items-center gap-6">
              <Wordmark />
              {nav && <div className="hidden md:block">{nav}</div>}
            </div>
            {headerActions && <div className="flex items-center">{headerActions}</div>}
          </div>
          {/* No celular o menu desce para uma segunda linha. */}
          {nav && <div className="overflow-x-auto px-2 pb-2 md:hidden">{nav}</div>}
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-8 sm:px-6 sm:pt-6">
        <div key={pathname} className="animate-fade-up">
          {children}
        </div>
      </main>

      <footer className="py-8 text-center text-sm text-fg-muted">by Lucas Vilela</footer>
    </div>
  );
}
