import type { ReactNode } from 'react';
import { COURSES, ISSUE_CATEGORIES } from '@staimme/shared';
import { BookOpen, ChevronRight, GraduationCap, Send } from 'lucide-react';
import { Button, Card, Input, StatusTag, type StatusTone } from '../components/ui';

const STATUSES: { label: string; tone: StatusTone; hint: string }[] = [
  { label: 'Aberto', tone: 'leaf', hint: 'Aguardando o professor' },
  { label: 'Respondido', tone: 'sage', hint: 'Professor já respondeu' },
  { label: 'Sem resposta há 24h', tone: 'alert', hint: 'Atenção ao prazo' },
  { label: 'Sem resposta há 48h', tone: 'danger', hint: 'Prazo estourado' },
  { label: 'Encerrado', tone: 'muted', hint: 'Avaliado pela IA' },
];

const PALETTE = [
  { name: 'Grafite', hex: '#17191C', className: 'bg-base' },
  { name: 'Leaf', hex: '#7FB069', className: 'bg-leaf' },
  { name: 'Sage', hex: '#BFD693', className: 'bg-sage' },
  { name: 'Mint', hex: '#CBE9BE', className: 'bg-mint' },
  { name: 'Cream', hex: '#DFE9A8', className: 'bg-cream' },
];

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Card className="flex flex-col gap-5">
      <div>
        <h2 className="font-display text-lg font-medium">{title}</h2>
        {description && <p className="text-sm text-fg-muted">{description}</p>}
      </div>
      {children}
    </Card>
  );
}

export function DesignSystemPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 py-6">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Design System
        </h1>
        <p className="max-w-xl text-fg-muted">
          Componentes do StAimme: vidro fluido sobre grafite, com o verde como cor de destaque.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Paleta" description="Grafite como base e verdes para destaque.">
          <div className="grid grid-cols-5 gap-3">
            {PALETTE.map((c) => (
              <div key={c.name} className="flex flex-col gap-2">
                <div className={`h-16 rounded-2xl border border-white/10 ${c.className}`} />
                <div>
                  <p className="text-sm">{c.name}</p>
                  <p className="font-mono text-[11px] text-fg-subtle">{c.hex}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Botões" description="Encolhem levemente ao toque.">
          <div className="flex flex-wrap items-center gap-3">
            <Button>
              <Send className="size-4" aria-hidden="true" /> Enviar resposta
            </Button>
            <Button variant="secondary">Ver turma</Button>
            <Button variant="ghost">
              Histórico <ChevronRight className="size-4" aria-hidden="true" />
            </Button>
            <Button variant="danger">Encerrar</Button>
            <Button loading>Salvando</Button>
            <Button disabled>Desabilitado</Button>
          </div>
        </Section>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_3fr]">
        <Section title="Status do chamado">
          <ul className="flex flex-col divide-y divide-white/[0.06]">
            {STATUSES.map((s) => (
              <li
                key={s.label}
                className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
              >
                <StatusTag tone={s.tone}>{s.label}</StatusTag>
                <span className="text-xs text-fg-subtle">{s.hint}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Campos">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Buscar chamado" placeholder="Ex.: revisão de nota" />
            <Input label="E-mail" hint="Use o e-mail institucional" type="email" />
            <Input label="Matrícula" defaultValue="abc" error="Somente números" />
            <Input label="Período" placeholder="1º ao 7º" />
          </div>
        </Section>
      </div>

      <Section title="Cursos" description="IFPE — Campus Garanhuns, turno noturno.">
        <div className="grid gap-4 md:grid-cols-3">
          {Object.values(COURSES).map((course, i) => (
            <Card
              key={course.code}
              variant={i === 0 ? 'highlight' : 'inset'}
              className="flex items-center gap-4 p-5"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-leaf/15 text-leaf">
                <GraduationCap className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-medium leading-snug">{course.label}</h3>
                <p className="text-sm text-fg-muted">{course.periods} períodos</p>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="Atendimento">
        <Card variant="inset" className="flex flex-col gap-0 overflow-hidden p-0">
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-2xl bg-white/[0.06] text-sage">
                <BookOpen className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-medium">Banco de Dados · ADS-N3</p>
                <p className="text-xs text-fg-muted">{ISSUE_CATEGORIES.nota_prova.label}</p>
              </div>
            </div>
            <StatusTag tone="sage">Respondido</StatusTag>
          </div>
          <div className="flex flex-col gap-4 px-5 py-6 text-sm">
            <div className="max-w-md self-start">
              <p className="mb-1.5 text-xs text-fg-subtle">Lucas Ferreira · 19:42</p>
              <p className="glass rounded-2xl rounded-tl-md px-4 py-3">
                Professora, posso pedir revisão da questão 3 da prova?
              </p>
            </div>
            <div className="max-w-md self-end">
              <p className="mb-1.5 text-right text-xs text-fg-subtle">Profa. Fernanda · 20:05</p>
              <p className="rounded-2xl rounded-tr-md border border-leaf/25 bg-leaf/15 px-4 py-3">
                Pode sim! Revisei e a questão vale 1,5 ponto. Já atualizei no sistema.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 border-t border-white/[0.06] px-5 py-4">
            <div className="flex-1">
              <Input aria-label="Mensagem" placeholder="Escreva uma mensagem…" />
            </div>
            <Button aria-label="Enviar" className="h-11 w-11 px-0">
              <Send className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </Card>
      </Section>
    </div>
  );
}
