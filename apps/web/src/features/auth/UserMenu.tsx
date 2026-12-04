import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { ROLE_INFO } from '@staimme/shared';
import { LogOut } from 'lucide-react';
import { initials } from '../../lib/initials';
import { useAuthStore } from '../../stores/auth';
import { Button } from '../../components/ui';

export function UserMenu() {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  if (!user) return null;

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
      <Button
        variant="ghost"
        size="sm"
        aria-label="Sair"
        onClick={() => {
          signOut();
          // Evita que dados de um perfil apareçam para o próximo.
          queryClient.clear();
          navigate('/login', { replace: true });
        }}
      >
        <LogOut className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
