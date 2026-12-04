import { Link } from 'react-router';
import { COURSES } from '@staimme/shared';
import { Plus } from 'lucide-react';
import { Card } from '../../components/ui';
import { PageHeader } from '../../components/layout/PageHeader';
import { useMyDisciplines } from '../../lib/disciplines';
import { firstName } from '../../lib/format';
import { useAuthStore } from '../../stores/auth';
import { ConversationList } from '../chat/ConversationList';
import { useConversations } from '../chat/api';
import { primaryLink } from '../../components/ui/Button';

export function StudentHome() {
  const user = useAuthStore((s) => s.user)!;
  const conversations = useConversations();
  const disciplines = useMyDisciplines();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Olá, ${firstName(user.name)}`}
        subtitle={user.course && `${COURSES[user.course].label} · ${user.period}º período`}
        actions={
          <Link to="/aluno/novo" className={primaryLink}>
            <Plus className="size-4" aria-hidden="true" /> Abrir chamado
          </Link>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card>
          <h2 className="mb-2 font-display text-lg font-medium">Meus chamados</h2>
          {conversations.isPending && <p className="text-sm text-fg-muted">Carregando…</p>}
          {conversations.data && (
            <ConversationList
              conversations={conversations.data}
              show="teacher"
              empty="Você ainda não abriu nenhum chamado."
            />
          )}
        </Card>

        <Card>
          <h2 className="mb-2 font-display text-lg font-medium">Minhas disciplinas</h2>
          {disciplines.data && !disciplines.data.length && (
            <p className="text-sm text-fg-muted">
              Sua turma ainda não tem disciplinas cadastradas pela secretaria.
            </p>
          )}
          <ul className="flex flex-col gap-2">
            {disciplines.data?.map((d) => (
              <li
                key={d.id}
                className="flex flex-col gap-0.5 rounded-xl border border-ink/10 bg-white/80 px-4 py-3"
              >
                <span className="font-medium">{d.name}</span>
                <span className="text-sm text-fg-muted">{d.teacher.name}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
