import type { FormEvent } from 'react';
import { Link } from 'react-router';
import { AuthCard, linkClass } from '../components/auth/AuthCard';
import { useSignIn } from '../components/auth/useSignIn';
import { Button, Input } from '../components/ui';

export function ActivatePage() {
  const { submit, pending, error, fields } = useSignIn('/auth/activate');

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit(Object.fromEntries(new FormData(event.currentTarget)));
  }

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6 py-6">
      <AuthCard
        title="Primeiro acesso"
        description="Use o código de 8 caracteres que a secretaria te passou para criar sua senha. Suas turmas já estarão prontas."
        error={error}
        footer={
          <p>
            Já criou a senha?{' '}
            <Link to="/login" className={linkClass}>
              Entrar
            </Link>
          </p>
        }
      >
        <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
          <Input
            label="E-mail institucional"
            name="email"
            type="email"
            autoComplete="email"
            required
            error={fields.email}
          />
          <Input
            label="Código de acesso"
            name="code"
            autoComplete="one-time-code"
            maxLength={8}
            className="font-mono tracking-[0.3em] uppercase"
            required
            error={fields.code}
          />
          <Input
            label="Nova senha"
            name="password"
            type="password"
            autoComplete="new-password"
            hint="Pelo menos 8 caracteres"
            required
            error={fields.password}
          />
          <Button type="submit" loading={pending} className="mt-2">
            Criar senha e entrar
          </Button>
        </form>
      </AuthCard>
    </div>
  );
}
