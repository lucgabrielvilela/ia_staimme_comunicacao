import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { COURSES, ROLE_INFO, type DisciplineWithTeacher, type User } from '@staimme/shared';
import {
  ArrowRight,
  BookOpen,
  FileSpreadsheet,
  Inbox,
  MessageSquarePlus,
  Trophy,
  Users,
} from 'lucide-react';
import { RoleIcon } from '../components/auth/RoleIcon';
import { Button, Card } from '../components/ui';
import { useMyDisciplines } from '../features/disciplines/api';
import { useAuthStore } from '../stores/auth';

function subtitle(user: User): string {
  if (user.role === 'student' && user.course) {
    return `${COURSES[user.course].label} · ${user.period}º período`;
  }
  return `${ROLE_INFO[user.role].label} · IFPE — Campus Garanhuns`;
}

function Panel({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <Card className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-2xl bg-white/[0.06] text-sage">
          {icon}
        </span>
        <h2 className="font-display text-lg font-medium">{title}</h2>
      </div>
      {children}
    </Card>
  );
}

/** Painel de algo que chega em uma próxima sprint. */
function Upcoming({ text, action }: { text: string; action: string }) {
  return (
    <Card variant="inset" className="flex flex-col items-start gap-4 py-7">
      <p className="text-sm text-fg-muted">{text}</p>
      <Button variant="secondary" size="sm" disabled title="Disponível em breve">
        {action}
      </Button>
    </Card>
  );
}

function DisciplineList({ role }: { role: 'student' | 'teacher' }) {
  const { data, isPending, error } = useMyDisciplines();

  if (isPending) return <p className="text-sm text-fg-muted">Carregando…</p>;
  if (error) return <p className="text-sm text-danger">{error.message}</p>;
  if (!data.length) {
    return (
      <Card variant="inset" className="py-7 text-sm text-fg-muted">
        {role === 'student'
          ? 'Sua turma ainda não tem disciplinas cadastradas pela secretaria.'
          : 'A secretaria ainda não vinculou disciplinas a você.'}
      </Card>
    );
  }

  const groups = new Map<string, DisciplineWithTeacher[]>();
  for (const d of data) groups.set(d.classGroup, [...(groups.get(d.classGroup) ?? []), d]);

  return (
    <div className="flex flex-col gap-4">
      {[...groups.entries()].map(([classGroup, items]) => (
        <div key={classGroup} className="flex flex-col gap-1">
          {role === 'teacher' && (
            <p className="text-xs text-fg-subtle">
              {COURSES[items[0]!.course].label} · {items[0]!.period}º período ·{' '}
              <span className="font-mono">{classGroup}</span>
            </p>
          )}
          <ul className="divide-y divide-white/[0.06]">
            {items.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-4 py-2.5">
                <span className="text-sm">{d.name}</span>
                {role === 'student' && (
                  <span className="text-right text-xs text-fg-muted">{d.teacher.name}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function HomePage() {
  const user = useAuthStore((s) => s.user);
  if (!user) return null;

  const firstName = user.name.replace(/^(Prof\.|Profa\.)\s*/, '').split(' ')[0];
  const icon = (Icon: typeof Inbox) => <Icon className="size-5" aria-hidden="true" />;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4 py-6">
        <span className="flex size-14 items-center justify-center rounded-3xl bg-leaf/15 text-leaf">
          <RoleIcon role={user.role} className="size-6" />
        </span>
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Olá, {firstName}
          </h1>
          <p className="text-fg-muted">{subtitle(user)}</p>
        </div>
      </div>

      <div className="grid items-start gap-6 md:grid-cols-2">
        {user.role === 'student' && (
          <>
            <Panel icon={icon(BookOpen)} title="Minhas disciplinas">
              <DisciplineList role="student" />
            </Panel>
            <Panel icon={icon(MessageSquarePlus)} title="Meus chamados">
              <Upcoming text="Você ainda não abriu nenhum chamado." action="Abrir chamado" />
            </Panel>
          </>
        )}

        {user.role === 'teacher' && (
          <>
            <Panel icon={icon(BookOpen)} title="Minhas turmas">
              <DisciplineList role="teacher" />
            </Panel>
            <div className="flex flex-col gap-6">
              <Panel icon={icon(Inbox)} title="Caixa de entrada">
                <Upcoming
                  text="Nenhum chamado das suas turmas por enquanto."
                  action="Ver chamados"
                />
              </Panel>
              <Panel icon={icon(Trophy)} title="Meu desempenho">
                <Upcoming
                  text="O score do mês aparece aqui depois dos primeiros atendimentos."
                  action="Ver detalhes"
                />
              </Panel>
            </div>
          </>
        )}

        {user.role === 'secretary' && (
          <>
            <Panel icon={icon(Users)} title="Turmas e professores">
              <Card variant="inset" className="flex flex-col items-start gap-4 py-7">
                <p className="text-sm text-fg-muted">
                  Cadastre professores, organize as disciplinas de cada turma e gere os códigos de
                  primeiro acesso.
                </p>
                <Link
                  to="/secretaria/gestao"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-leaf px-3.5 text-sm font-medium text-base transition-all hover:bg-leaf-strong active:scale-[0.97]"
                >
                  Gerenciar <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Card>
            </Panel>
            <Panel icon={icon(FileSpreadsheet)} title="Propostas de bônus">
              <Upcoming text="Nenhuma proposta aguardando revisão." action="Exportar CSV" />
            </Panel>
          </>
        )}
      </div>
    </div>
  );
}
