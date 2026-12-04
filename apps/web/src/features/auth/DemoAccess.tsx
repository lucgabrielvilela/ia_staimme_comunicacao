import { useEffect, useState } from 'react';
import { COURSES, ROLE_INFO, USER_ROLES, type User, type UserRole } from '@staimme/shared';
import { ChevronRight } from 'lucide-react';
import { api } from '../../lib/api';
import { cn } from '../../lib/cn';
import { initials } from '../../lib/initials';
import { Card } from '../../components/ui';
import { RoleIcon } from './RoleIcon';
import { useSignIn } from './useSignIn';

function describe(user: User): string {
  if (user.role === 'student' && user.course) {
    return `${COURSES[user.course].code} · ${user.period}º período`;
  }
  return user.email;
}

/** Acesso de demonstração: escolhe um perfil do seed e entra sem senha. */
export function DemoAccess() {
  const [users, setUsers] = useState<User[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole>('student');
  const [pendingId, setPendingId] = useState<string | null>(null);
  const { submit, error } = useSignIn('/auth/demo-login');

  useEffect(() => {
    api<User[]>('/auth/demo-users')
      .then(setUsers)
      .catch((err: Error) => setLoadError(err.message));
  }, []);

  const roleUsers = users?.filter((u) => u.role === role) ?? [];
  const message = loadError ?? error;

  return (
    <Card className="flex flex-col gap-5 p-7">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Explorar como visitante
        </h2>
        <p className="text-sm text-fg-muted">
          Escolha um perfil de demonstração e entre sem senha.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Perfil"
        className="grid grid-cols-3 gap-1 rounded-2xl bg-white/[0.04] p-1"
      >
        {USER_ROLES.map((r) => (
          <button
            key={r}
            type="button"
            role="tab"
            aria-selected={role === r}
            onClick={() => setRole(r)}
            className={cn(
              'flex items-center justify-center gap-2 rounded-xl py-2 text-sm transition-colors',
              role === r ? 'bg-white/10 text-fg shadow-sm' : 'text-fg-muted hover:text-fg',
            )}
          >
            <RoleIcon role={r} className="size-4" />
            {ROLE_INFO[r].label}
          </button>
        ))}
      </div>

      {message && (
        <p role="alert" className="text-sm text-danger">
          {message}
        </p>
      )}

      <ul
        className="flex max-h-80 flex-col gap-1 overflow-y-auto"
        aria-label={`Perfis de ${ROLE_INFO[role].label}`}
      >
        {users === null && !loadError
          ? Array.from({ length: 4 }, (_, i) => (
              <li key={i} className="h-14 animate-pulse rounded-2xl bg-white/[0.04]" />
            ))
          : roleUsers.map((user) => (
              <li key={user.id}>
                <button
                  type="button"
                  onClick={() => {
                    setPendingId(user.id);
                    void submit({ userId: user.id }).finally(() => setPendingId(null));
                  }}
                  disabled={pendingId !== null}
                  aria-busy={pendingId === user.id || undefined}
                  className={cn(
                    'group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors',
                    'hover:bg-white/[0.06] focus-visible:bg-white/[0.06] focus-visible:outline-none',
                    'disabled:cursor-wait disabled:opacity-60',
                  )}
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-sm font-medium text-sage">
                    {initials(user.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{user.name}</span>
                    <span className="block truncate text-xs text-fg-subtle">{describe(user)}</span>
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className="size-4 text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-leaf"
                  />
                </button>
              </li>
            ))}
      </ul>
    </Card>
  );
}
