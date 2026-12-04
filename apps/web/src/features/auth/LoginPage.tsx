import type { FormEvent } from 'react';
import { Link, Navigate } from 'react-router';
import { ROLE_INFO } from '@staimme/shared';
import { AuthCard, linkClass } from './AuthCard';
import { DemoAccess } from './DemoAccess';
import { useSignIn } from './useSignIn';
import { Button, Input } from '../../components/ui';
import { useAuthStore } from '../../stores/auth';

export function LoginPage() {
  const currentUser = useAuthStore((s) => s.user);
  const { submit, pending, error, fields } = useSignIn('/auth/login');

  if (currentUser) return <Navigate to={ROLE_INFO[currentUser.role].home} replace />;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit(Object.fromEntries(new FormData(event.currentTarget)));
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-13rem)] max-w-4xl flex-col justify-center gap-6">
      <div className="flex flex-col items-center gap-1 text-center">
        <img
          src="/logo.png"
          alt=""
          width={48}
          height={48}
          className="mb-2 size-12 rounded-xl shadow-[0_8px_20px_-8px_var(--color-leaf)]"
        />
        <h1 className="font-display text-2xl font-semibold tracking-tight">Acesse o StAimme</h1>
        <p className="text-sm text-fg-muted">
          Dúvidas acadêmicas direto com o professor, organizadas por turma e assunto.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <AuthCard
          title="Entrar"
          description="Use o e-mail e a senha da sua conta."
          error={error}
          footer={
            <div className="flex flex-col gap-2">
              <p>
                É aluno e ainda não tem conta?{' '}
                <Link to="/cadastro" className={linkClass}>
                  Criar conta
                </Link>
              </p>
              <p>
                Professor recebeu um código da secretaria?{' '}
                <Link to="/primeiro-acesso" className={linkClass}>
                  Primeiro acesso
                </Link>
              </p>
            </div>
          }
        >
          <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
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
            <Button type="submit" loading={pending} className="mt-2">
              Entrar
            </Button>
          </form>
        </AuthCard>

        <DemoAccess />
      </div>
    </div>
  );
}
