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
    <div className="mx-auto -mt-3 flex min-h-[calc(100dvh-12rem)] max-w-4xl flex-col justify-center gap-4">
      <div className="flex flex-col items-center gap-0.5 text-center">
        <h1 className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight">
          <img src="/logo.png" alt="" width={28} height={28} className="size-7 rounded-[7px]" />
          Acesse o StAimme
        </h1>
        <p className="text-sm text-fg-muted">
          Dúvidas acadêmicas direto com o professor, organizadas por turma e assunto.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <AuthCard
          title="Entrar"
          description="Use o e-mail e a senha da sua conta."
          error={error}
          footer={
            <div className="flex flex-col gap-1">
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
          }
        >
          <form onSubmit={onSubmit} className="flex flex-col gap-3" noValidate>
            <Input
              label="E-mail"
              name="email"
              type="email"
              autoComplete="email"
              className="h-10"
              required
              error={fields.email}
            />
            <Input
              label="Senha"
              name="password"
              type="password"
              autoComplete="current-password"
              className="h-10"
              required
              error={fields.password}
            />
            <Button type="submit" loading={pending} className="mt-1">
              Entrar
            </Button>
          </form>
        </AuthCard>

        <div className="md:relative">
          <DemoAccess className="md:absolute md:inset-0" />
        </div>
      </div>
    </div>
  );
}
