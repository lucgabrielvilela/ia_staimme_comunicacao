import type { ReactNode } from 'react';
import { MessagesSquare } from 'lucide-react';
import { GlassBadge } from '../ui';

export interface AppShellProps {
  /** Conteúdo à direita do cabeçalho (ex.: usuário logado, ações). */
  headerActions?: ReactNode;
  children: ReactNode;
}

export function AppShell({ headerActions, children }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-white/10 bg-slate-950/60 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/20 text-emerald-300">
              <MessagesSquare className="size-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold tracking-tight">StAimme</span>
            <GlassBadge tone="slate" className="hidden sm:inline-flex">
              IFPE · Garanhuns
            </GlassBadge>
          </div>
          {headerActions && <div className="flex items-center gap-2">{headerActions}</div>}
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>

      <footer className="border-t border-white/10 py-6 text-center text-xs text-slate-500">
        StAimme — Plataforma de Comunicação Acadêmica · Projeto de portfólio
      </footer>
    </div>
  );
}
