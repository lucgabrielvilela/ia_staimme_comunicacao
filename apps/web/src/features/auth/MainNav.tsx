import { NavLink } from 'react-router';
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

export function MainNav({ className }: { className?: string }) {
  const user = useAuthStore((s) => s.user);
  if (!user) return null;

  return (
    <nav aria-label="Menu principal" className={cn('flex gap-1', className)}>
      {LINKS[user.role].map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            cn(
              'rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors',
              isActive ? 'bg-leaf/12 text-leaf' : 'text-fg-muted hover:bg-ink/[0.05] hover:text-fg',
            )
          }
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}
