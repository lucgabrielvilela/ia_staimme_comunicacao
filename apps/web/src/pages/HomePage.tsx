import { COURSES, ROLE_INFO, type User, type UserRole } from '@staimme/shared';
import { FileSpreadsheet, Inbox, MessageSquarePlus, Trophy, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { RoleIcon } from '../components/auth/RoleIcon';
import { Button, Card } from '../components/ui';
import { useAuthStore } from '../stores/auth';

interface Panel {
  icon: ReactNode;
  title: string;
  empty: string;
  action: string;
}

const PANELS: Record<UserRole, Panel[]> = {
  student: [
    {
      icon: <MessageSquarePlus className="size-5" aria-hidden="true" />,
      title: 'Meus chamados',
      empty: 'Você ainda não abriu nenhum chamado.',
      action: 'Abrir chamado',
    },
  ],
  teacher: [
    {
      icon: <Inbox className="size-5" aria-hidden="true" />,
      title: 'Caixa de entrada',
      empty: 'Nenhum chamado das suas turmas por enquanto.',
      action: 'Ver turmas',
    },
    {
      icon: <Trophy className="size-5" aria-hidden="true" />,
      title: 'Meu desempenho',
      empty: 'O score do mês aparece aqui depois dos primeiros atendimentos.',
      action: 'Ver detalhes',
    },
  ],
  secretary: [
    {
      icon: <Users className="size-5" aria-hidden="true" />,
      title: 'Turmas e professores',
      empty: 'Cadastre professores, disciplinas e turmas da instituição.',
      action: 'Gerenciar',
    },
    {
      icon: <FileSpreadsheet className="size-5" aria-hidden="true" />,
      title: 'Propostas de bônus',
      empty: 'Nenhuma proposta aguardando revisão.',
      action: 'Exportar CSV',
    },
  ],
};

function subtitle(user: User): string {
  if (user.role === 'student' && user.course) {
    return `${COURSES[user.course].label} · ${user.period}º período`;
  }
  return `${ROLE_INFO[user.role].label} · IFPE — Campus Garanhuns`;
}

export function HomePage() {
  const user = useAuthStore((s) => s.user);
  if (!user) return null;

  const firstName = user.name.replace(/^(Prof\.|Profa\.)\s*/, '').split(' ')[0];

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

      <div className="grid gap-6 md:grid-cols-2">
        {PANELS[user.role].map((panel) => (
          <Card key={panel.title} className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-2xl bg-white/[0.06] text-sage">
                {panel.icon}
              </span>
              <h2 className="font-display text-lg font-medium">{panel.title}</h2>
            </div>
            <Card variant="inset" className="flex flex-col items-start gap-4 py-8">
              <p className="text-sm text-fg-muted">{panel.empty}</p>
              <Button variant="secondary" size="sm" disabled title="Disponível em breve">
                {panel.action}
              </Button>
            </Card>
          </Card>
        ))}
      </div>
    </div>
  );
}
