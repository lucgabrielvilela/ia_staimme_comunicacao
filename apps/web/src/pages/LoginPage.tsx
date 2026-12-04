import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import {
  COURSES,
  ROLE_INFO,
  USER_ROLES,
  type AuthResponse,
  type User,
  type UserRole,
} from '@staimme/shared';
import { ChevronRight } from 'lucide-react';
import { RoleIcon } from '../components/auth/RoleIcon';
import { Card } from '../components/ui';
import { api } from '../lib/api';
import { cn } from '../lib/cn';
import { useAuthStore } from '../stores/auth';

const ROLE_DESCRIPTION: Record<UserRole, string> = {
  student: 'Abra chamados e converse com seus professores.',
  teacher: 'Atenda as turmas e acompanhe seu desempenho.',
  rh: 'Revise as propostas de bônus e exporte o lote.',
};

function describe(user: User): string {
  if (user.role === 'student' && user.course) {
    return `${COURSES[user.course].code} · ${user.period}º período`;
  }
  return user.email;
}

export function LoginPage() {
  const currentUser = useAuthStore((s) => s.user);
  const signIn = useAuthStore((s) => s.signIn);
  const navigate = useNavigate();

  const [users, setUsers] = useState<User[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    api<User[]>('/auth/demo-users')
      .then(setUsers)
      .catch((err: Error) => setError(err.message));
  }, []);

  if (currentUser) return <Navigate to={ROLE_INFO[currentUser.role].home} replace />;

  async function enterAs(user: User) {
    setPendingId(user.id);
    setError(null);
    try {
      const auth = await api<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ userId: user.id }),
      });
      signIn(auth);
      navigate(ROLE_INFO[auth.user.role].home, { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setPendingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2 py-6">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Entrar no StAimme
        </h1>
        <p className="max-w-xl text-fg-muted">
          Ambiente de demonstração: escolha um perfil para entrar, sem senha.
        </p>
      </div>

      {error && (
        <Card variant="inset" role="alert" className="border-danger/30 text-sm text-danger">
          {error}
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {USER_ROLES.map((role) => {
          const roleUsers = users?.filter((u) => u.role === role) ?? [];
          return (
            <Card key={role} className="flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-leaf/15 text-leaf">
                  <RoleIcon role={role} className="size-5" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-medium">{ROLE_INFO[role].label}</h2>
                  <p className="text-sm text-fg-muted">{ROLE_DESCRIPTION[role]}</p>
                </div>
              </div>

              <ul className="flex flex-col gap-1" aria-label={`Perfis de ${ROLE_INFO[role].label}`}>
                {users === null && !error
                  ? Array.from({ length: 3 }, (_, i) => (
                      <li key={i} className="h-14 animate-pulse rounded-2xl bg-white/[0.04]" />
                    ))
                  : roleUsers.map((user) => (
                      <li key={user.id}>
                        <button
                          type="button"
                          onClick={() => enterAs(user)}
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
                            <span className="block truncate text-xs text-fg-subtle">
                              {describe(user)}
                            </span>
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
        })}
      </div>
    </div>
  );
}

export function initials(name: string): string {
  const parts = name
    .replace(/^(Prof\.|Profa\.)\s*/, '')
    .replace(/\s*\(.*\)$/, '')
    .split(' ')
    .filter(Boolean);
  return (
    (parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts.at(-1)?.[0] ?? '') : '')
  ).toUpperCase();
}
