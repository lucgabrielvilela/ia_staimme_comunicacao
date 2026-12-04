import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { ROLE_INFO } from '@staimme/shared';
import { LogOut } from 'lucide-react';
import { initials } from '../../lib/initials';
import { useAuthStore } from '../../stores/auth';
import { ThemeToggle } from '../../components/layout/ThemeToggle';

export function UserMenu() {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Sem login, o cabeçalho mostra só o botão de tema.
  if (!user) return <ThemeToggle />;

  return (
    <div className="flex items-center gap-3">
      <div className="hidden text-right sm:block">
        <p className="text-sm leading-tight font-medium whitespace-nowrap">{user.name}</p>
        <p className="text-sm text-fg-muted">{ROLE_INFO[user.role].label}</p>
      </div>
      <span
        aria-hidden="true"
        className="flex size-9 items-center justify-center rounded-full bg-leaf/15 text-sm font-medium text-leaf"
      >
        {initials(user.name)}
      </span>
      {/* Ações em ícones do mesmo tamanho, alinhadas ao avatar. */}
      <div className="flex items-center gap-0.5 border-l border-ink/10 pl-2">
        <ThemeToggle />
        <button
          type="button"
          aria-label="Sair"
          title="Sair"
          className="flex size-9 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-ink/[0.07] hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
          onClick={() => {
            signOut();
            // Evita que dados de um perfil apareçam para o próximo.
            queryClient.clear();
            navigate('/login', { replace: true });
          }}
        >
          <LogOut className="size-[18px]" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
