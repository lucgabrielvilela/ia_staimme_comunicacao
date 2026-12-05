import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router';
import { ROLE_INFO } from '@staimme/shared';
import { linkClass } from './AuthCard';
import { LoginHero } from './LoginHero';
import { cn } from '../../lib/cn';
import { DemoAccess } from './DemoAccess';
import { useSignIn } from './useSignIn';
import { Button, Input } from '../../components/ui';
import { useAuthStore } from '../../stores/auth';

const MODES = [
  ['demo', 'Visitante'],
  ['login', 'Entrar com e-mail'],
] as const;

export function LoginPage() {
  // Quem chega pelo portfólio quer explorar, então o acesso de visitante vem primeiro.
  const [mode, setMode] = useState<'demo' | 'login'>('demo');
  const currentUser = useAuthStore((s) => s.user);
  const { submit, pending, error, fields } = useSignIn('/auth/login');

  if (currentUser) return <Navigate to={ROLE_INFO[currentUser.role].home} replace />;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit(Object.fromEntries(new FormData(event.currentTarget)));
  }

  return (
    <div className="mx-auto -mt-3 grid max-w-5xl grid-cols-1 gap-4 md:min-h-[min(34rem,calc(100dvh-8.5rem))] md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <LoginHero />

      {/* No desktop o painel não define a altura da linha: acompanha o destaque ao lado e rola por dentro. */}
      <section className="glass flex min-h-0 min-w-0 flex-col gap-5 rounded-[1.75rem] p-6 sm:p-7 md:overflow-y-auto md:[contain:size]">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-2xl font-semibold tracking-tight">Boas-vindas</h2>
          <p className="text-sm text-fg-muted">
            {mode === 'demo'
              ? 'Escolha um perfil de demonstração e entre sem senha.'
              : 'Use o e-mail e a senha da sua conta.'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Forma de acesso"
          className="grid grid-cols-2 gap-1 rounded-full bg-ink/[0.05] p-1"
        >
          {MODES.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={mode === key}
              onClick={() => setMode(key)}
              className={cn(
                'rounded-full py-2 text-sm transition-all',
                mode === key
                  ? 'bg-leaf-solid font-medium text-white shadow-sm'
                  : 'text-fg-muted hover:text-fg',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Os dois painéis ficam montados; só o ativo aparece. */}
        <DemoAccess className={cn('min-h-0 flex-1', mode !== 'demo' && 'hidden')} />

        <div className={cn('flex flex-col gap-4', mode !== 'login' && 'hidden')}>
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
            >
              {error}
            </p>
          )}
          <form onSubmit={onSubmit} className="flex flex-col gap-3" noValidate>
            <Input
              label="E-mail"
              name="email"
              type="email"
              autoComplete="email"
              required
              error={fields.email}
            />
            <Input
              label="Senha"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              error={fields.password}
            />
            <Button type="submit" loading={pending} className="mt-1">
              Entrar
            </Button>
          </form>
          <div className="flex flex-col gap-1 border-t border-ink/[0.08] pt-4 text-sm text-fg-muted">
            <p>
              Aluno sem conta?{' '}
              <Link to="/cadastro" className={linkClass}>
                Criar conta
              </Link>
            </p>
            <p>
              Professor com código da secretaria?{' '}
              <Link to="/primeiro-acesso" className={linkClass}>
                Primeiro acesso
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
