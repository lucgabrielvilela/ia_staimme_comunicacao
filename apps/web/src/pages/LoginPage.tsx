import type { FormEvent } from 'react';
import { Link, Navigate } from 'react-router';
import { ROLE_INFO } from '@staimme/shared';
import { AuthCard, linkClass } from '../components/auth/AuthCard';
import { DemoAccess } from '../components/auth/DemoAccess';
import { useSignIn } from '../components/auth/useSignIn';
import { Button, Input } from '../components/ui';
import { useAuthStore } from '../stores/auth';

export function LoginPage() {
  const currentUser = useAuthStore((s) => s.user);
  const { submit, pending, error, fields } = useSignIn('/auth/login');

  if (currentUser) return <Navigate to={ROLE_INFO[currentUser.role].home} replace />;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit(Object.fromEntries(new FormData(event.currentTarget)));
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2 py-6">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Bem-vindo ao StAimme
        </h1>
        <p className="max-w-xl text-fg-muted">
          Dúvidas acadêmicas direto com o professor, organizadas por turma e assunto.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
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
