import { useState, type FormEvent } from 'react';
import type { TeacherInvite } from '@staimme/shared';
import { KeyRound, UserPlus } from 'lucide-react';
import { Button, Card, Input, StatusTag } from '../../components/ui';
import { ApiError } from '../../lib/api';
import { useCreateTeacher, useRenewInvite, useTeachers } from './api';
import { InviteCode } from './InviteCode';

export function TeachersTab() {
  const teachers = useTeachers();
  const create = useCreateTeacher();
  const renew = useRenewInvite();
  const [invite, setInvite] = useState<TeacherInvite | null>(null);
  const fields = create.error instanceof ApiError ? create.error.fields : {};

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as { name: string; email: string };
    create.mutate(data, {
      onSuccess: (result) => {
        setInvite(result);
        form.reset();
      },
    });
  }

  return (
    <div className="flex flex-col gap-6">
      {invite && <InviteCode invite={invite} onClose={() => setInvite(null)} />}

      <Card className="flex flex-col gap-5">
        <div>
          <h2 className="font-display text-lg font-medium">Cadastrar professor</h2>
          <p className="text-sm text-fg-muted">
            O professor recebe um código para criar a senha. As turmas dele vêm das disciplinas.
          </p>
        </div>
        <form
          onSubmit={onSubmit}
          noValidate
          className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-start"
        >
          <Input label="Nome completo" name="name" required error={fields.name} />
          <Input
            label="E-mail institucional"
            name="email"
            type="email"
            required
            error={fields.email}
          />
          <Button type="submit" loading={create.isPending} className="md:mt-7">
            <UserPlus className="size-4" aria-hidden="true" /> Cadastrar
          </Button>
        </form>
        {create.error && !Object.keys(fields).length && (
          <p role="alert" className="text-sm text-danger">
            {create.error.message}
          </p>
        )}
      </Card>

      <Card className="flex flex-col gap-2">
        <h2 className="font-display text-lg font-medium">Professores</h2>
        {teachers.isPending && <p className="py-4 text-sm text-fg-muted">Carregando…</p>}
        {teachers.error && <p className="text-sm text-danger">{teachers.error.message}</p>}
        <ul className="flex flex-col gap-2">
          {teachers.data?.map((t) => (
            <li
              key={t.id}
              className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-ink/10 bg-pane/80 px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium">{t.name}</p>
                <p className="truncate text-sm text-fg-muted">{t.email}</p>
              </div>
              <span className="text-sm text-fg-muted">
                {t.disciplineCount} {t.disciplineCount === 1 ? 'disciplina' : 'disciplinas'}
              </span>
              <StatusTag tone={t.active ? 'leaf' : 'alert'}>
                {t.active ? 'Ativo' : 'Aguardando primeiro acesso'}
              </StatusTag>
              {!t.active && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={renew.isPending}
                  onClick={() => renew.mutate(t.id, { onSuccess: setInvite })}
                >
                  <KeyRound className="size-4" aria-hidden="true" /> Novo código
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
