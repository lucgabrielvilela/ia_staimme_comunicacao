import { useMemo, useState, type FormEvent } from 'react';
import {
  COURSES,
  COURSE_TYPES,
  type CourseType,
  type DisciplineWithTeacher,
} from '@staimme/shared';
import { Plus, Trash2 } from 'lucide-react';
import { Button, Card, Input, Select } from '../../components/ui';
import { ApiError } from '../../lib/api';
import {
  useCreateDiscipline,
  useDeleteDiscipline,
  useDisciplines,
  useTeachers,
  useUpdateDiscipline,
} from './api';

const courseOptions = COURSE_TYPES.map((c) => ({ value: c, label: COURSES[c].label }));

function groupByClass(items: DisciplineWithTeacher[]) {
  const groups = new Map<string, DisciplineWithTeacher[]>();
  for (const d of items) groups.set(d.classGroup, [...(groups.get(d.classGroup) ?? []), d]);
  return [...groups.entries()];
}

export function DisciplinesTab() {
  const disciplines = useDisciplines();
  const teachers = useTeachers();
  const create = useCreateDiscipline();
  const update = useUpdateDiscipline();
  const remove = useDeleteDiscipline();
  const [course, setCourse] = useState<CourseType>('CienciaComputacao');
  const [filter, setFilter] = useState<CourseType | 'all'>('all');

  const fields = create.error instanceof ApiError ? create.error.fields : {};
  const teacherOptions = (teachers.data ?? []).map((t) => ({ value: t.id, label: t.name }));
  const periodOptions = Array.from({ length: COURSES[course].periods }, (_, i) => ({
    value: String(i + 1),
    label: `${i + 1}º período`,
  }));
  const groups = useMemo(
    () =>
      groupByClass((disciplines.data ?? []).filter((d) => filter === 'all' || d.course === filter)),
    [disciplines.data, filter],
  );
  const actionError = update.error ?? remove.error;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    create.mutate(
      {
        name: String(data.name),
        course: data.course as CourseType,
        period: Number(data.period),
        teacherId: String(data.teacherId ?? ''),
      },
      { onSuccess: () => form.reset() },
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="flex flex-col gap-5">
        <div>
          <h2 className="font-display text-lg font-medium">Nova disciplina</h2>
          <p className="text-sm text-fg-muted">
            A turma é o curso + período. Os alunos dessa turma passam a ver a disciplina e o
            professor.
          </p>
        </div>
        <form onSubmit={onSubmit} noValidate className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Select
            label="Curso"
            name="course"
            value={course}
            onChange={(e) => setCourse(e.target.value as CourseType)}
            options={courseOptions}
          />
          <Select
            key={course}
            label="Período"
            name="period"
            defaultValue="1"
            options={periodOptions}
            error={fields.period}
          />
          <Input label="Disciplina" name="name" required error={fields.name} />
          <Select
            label="Professor"
            name="teacherId"
            defaultValue=""
            placeholder="Escolha o professor"
            options={teacherOptions}
            error={fields.teacherId}
          />
          <div className="flex items-center gap-4 md:col-span-2 lg:col-span-4">
            <Button type="submit" loading={create.isPending}>
              <Plus className="size-4" aria-hidden="true" /> Adicionar disciplina
            </Button>
            {create.error && !Object.keys(fields).length && (
              <p role="alert" className="text-sm text-danger">
                {create.error.message}
              </p>
            )}
          </div>
        </form>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        {(['all', ...COURSE_TYPES] as const).map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={filter === c}
            onClick={() => setFilter(c)}
            className={`rounded-xl px-3.5 py-1.5 text-sm transition-colors ${
              filter === c ? 'bg-ink/10 text-fg' : 'text-fg-muted hover:text-fg'
            }`}
          >
            {c === 'all' ? 'Todos os cursos' : COURSES[c].label}
          </button>
        ))}
      </div>

      {actionError && (
        <p role="alert" className="text-sm text-danger">
          {actionError.message}
        </p>
      )}
      {disciplines.isPending && <p className="text-sm text-fg-muted">Carregando…</p>}

      <div className="grid gap-4 lg:grid-cols-2">
        {groups.map(([classGroup, items]) => (
          <Card key={classGroup} className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <h3 className="font-display font-medium">
                {COURSES[items[0]!.course].label} · {items[0]!.period}º período
              </h3>
              <span className="font-mono text-sm text-fg-muted">{classGroup}</span>
            </div>
            <ul className="flex flex-col gap-2">
              {items.map((d) => (
                <li
                  key={d.id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-ink/10 bg-pane/80 px-4 py-2.5"
                >
                  <p className="min-w-40 flex-1 font-medium">{d.name}</p>
                  <div className="w-56">
                    <Select
                      aria-label={`Professor de ${d.name}`}
                      value={d.teacher.id}
                      onChange={(e) => update.mutate({ id: d.id, teacherId: e.target.value })}
                      options={teacherOptions}
                      className="h-9 text-sm"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Remover ${d.name}`}
                    onClick={() => {
                      if (confirm(`Remover ${d.name} da turma ${classGroup}?`)) remove.mutate(d.id);
                    }}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
