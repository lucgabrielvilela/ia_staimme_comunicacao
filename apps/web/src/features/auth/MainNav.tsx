import { useLayoutEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import type { UserRole } from '@staimme/shared';
import { cn } from '../../lib/cn';
import { useAuthStore } from '../../stores/auth';

/** Atalhos de cada perfil. `end` evita marcar a página inicial nas subpáginas. */
const LINKS: Record<UserRole, { to: string; label: string; end?: boolean }[]> = {
  student: [
    { to: '/aluno', label: 'Meus chamados', end: true },
    { to: '/aluno/novo', label: 'Abrir chamado' },
  ],
  teacher: [
    { to: '/professor', label: 'Caixa de entrada', end: true },
    { to: '/professor/desempenho', label: 'Meu desempenho' },
  ],
  secretary: [
    { to: '/secretaria', label: 'Bônus', end: true },
    { to: '/secretaria/gestao', label: 'Turmas e professores' },
  ],
};

/** Pílula que desliza até o item ativo do menu. */
function useActivePill() {
  const nav = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const active = nav.current?.querySelector<HTMLElement>('[aria-current="page"]');
      setPill(active ? { left: active.offsetLeft, width: active.offsetWidth } : null);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [pathname]);

  return { nav, pill };
}

export function MainNav({ className }: { className?: string }) {
  const user = useAuthStore((s) => s.user);
  const { nav, pill } = useActivePill();
  if (!user) return null;

  return (
    <nav ref={nav} aria-label="Menu principal" className={cn('relative flex gap-1', className)}>
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-y-0 rounded-full bg-leaf/12 transition-[left,width,opacity] duration-500 ease-[cubic-bezier(0.2,0.9,0.3,1)]',
          pill ? 'opacity-100' : 'opacity-0',
        )}
        style={pill ?? undefined}
      />
      {LINKS[user.role].map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            cn(
              'relative rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors duration-300',
              isActive ? 'text-leaf' : 'text-fg-muted hover:bg-ink/[0.05] hover:text-fg',
            )
          }
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}
