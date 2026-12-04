import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { COURSES, COURSE_TYPES, type CourseType } from '@staimme/shared';
import { AuthCard, linkClass } from '../components/auth/AuthCard';
import { useSignIn } from '../components/auth/useSignIn';
import { Button, Input, Select } from '../components/ui';

const courseOptions = COURSE_TYPES.map((c) => ({ value: c, label: COURSES[c].label }));

export function RegisterPage() {
  const { submit, pending, error, fields } = useSignIn('/auth/register');
  const [course, setCourse] = useState<CourseType | ''>('');

  const periodOptions = course
    ? Array.from({ length: COURSES[course].periods }, (_, i) => ({
        value: String(i + 1),
        label: `${i + 1}º período`,
      }))
    : [];

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit(Object.fromEntries(new FormData(event.currentTarget)));
  }

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6 py-6">
      <AuthCard
        title="Criar conta de aluno"
        description="Informe sua turma para ver as disciplinas e os professores dela."
        error={error}
        footer={
          <p>
            Já tem conta?{' '}
            <Link to="/login" className={linkClass}>
              Entrar
            </Link>
          </p>
        }
      >
        <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
          <Input
            label="Nome completo"
            name="name"
            autoComplete="name"
            required
            error={fields.name}
          />
          <Input
            label="E-mail"
            name="email"
            type="email"
            autoComplete="email"
            required
            error={fields.email}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Curso"
              name="course"
              value={course}
              onChange={(e) => setCourse(e.target.value as CourseType)}
              placeholder="Escolha o curso"
              options={courseOptions}
              required
              error={fields.course}
            />
            <Select
              key={course}
              label="Período"
              name="period"
              defaultValue=""
              placeholder={course ? 'Escolha o período' : 'Escolha o curso antes'}
              options={periodOptions}
              disabled={!course}
              required
              error={fields.period}
            />
          </div>
          <Input
            label="Senha"
            name="password"
            type="password"
            autoComplete="new-password"
            hint="Pelo menos 8 caracteres"
            required
            error={fields.password}
          />
          <Button type="submit" loading={pending} className="mt-2">
            Criar conta
          </Button>
        </form>
      </AuthCard>
    </div>
  );
}
