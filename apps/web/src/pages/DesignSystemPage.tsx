import type { ReactNode } from 'react';
import { COURSES, ISSUE_CATEGORIES } from '@staimme/shared';
import { Search, Send } from 'lucide-react';
import { GlassBadge, GlassButton, GlassCard, GlassInput, type BadgeTone } from '../components/ui';

const STATUS_BADGES: { label: string; tone: BadgeTone }[] = [
  { label: 'Aberto', tone: 'cyan' },
  { label: 'Respondido', tone: 'emerald' },
  { label: 'Sem resposta > 24h', tone: 'amber' },
  { label: 'Sem resposta > 48h', tone: 'rose' },
  { label: 'Encerrado', tone: 'slate' },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wider text-slate-400 uppercase">{title}</h2>
      {children}
    </section>
  );
}

export function DesignSystemPage() {
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Design System</h1>
        <p className="max-w-2xl text-slate-400">
          Componentes glassmorphism do StAimme: vidro translúcido, sombras sutis e alta legibilidade
          sobre o canvas escuro.
        </p>
      </div>

      <Section title="Botões">
        <GlassCard className="flex flex-wrap items-center gap-3">
          <GlassButton>
            <Send className="size-4" aria-hidden="true" /> Enviar resposta
          </GlassButton>
          <GlassButton variant="secondary">Secundário</GlassButton>
          <GlassButton variant="ghost">Ghost</GlassButton>
          <GlassButton variant="danger">Encerrar</GlassButton>
          <GlassButton loading>Salvando</GlassButton>
          <GlassButton disabled>Desabilitado</GlassButton>
          <GlassButton size="sm" variant="secondary">
            Pequeno
          </GlassButton>
          <GlassButton size="lg">Grande</GlassButton>
        </GlassCard>
      </Section>

      <Section title="Badges de status">
        <GlassCard className="flex flex-wrap gap-2">
          {STATUS_BADGES.map((b) => (
            <GlassBadge key={b.label} tone={b.tone}>
              {b.label}
            </GlassBadge>
          ))}
        </GlassCard>
      </Section>

      <Section title="Campos">
        <GlassCard className="grid gap-4 sm:grid-cols-3">
          <GlassInput label="Buscar chamado" placeholder="Ex.: revisão de nota" />
          <GlassInput label="E-mail" hint="Use o e-mail institucional" type="email" />
          <GlassInput label="Matrícula" defaultValue="abc" error="Somente números" />
        </GlassCard>
      </Section>

      <Section title="Cards">
        <div className="grid gap-4 md:grid-cols-3">
          {Object.values(COURSES).map((course) => (
            <GlassCard key={course.code} className="flex flex-col gap-2">
              <GlassBadge className="self-start">{course.code}</GlassBadge>
              <h3 className="font-semibold">{course.label}</h3>
              <p className="text-sm text-slate-400">{course.periods} períodos · noturno</p>
            </GlassCard>
          ))}
        </div>
      </Section>

      <Section title="Chat ativo">
        <GlassCard variant="chat" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Banco de Dados · ADS-N3</p>
              <p className="text-xs text-slate-400">{ISSUE_CATEGORIES.nota_prova.label}</p>
            </div>
            <GlassBadge tone="emerald">Respondido</GlassBadge>
          </div>
          <div className="flex flex-col gap-3 text-sm">
            <p className="max-w-md self-start rounded-2xl rounded-tl-sm bg-white/10 px-4 py-2">
              Professora, posso pedir revisão da questão 3 da prova?
            </p>
            <p className="max-w-md self-end rounded-2xl rounded-tr-sm bg-emerald-500/20 px-4 py-2 text-emerald-50">
              Pode sim! Revisei e a questão vale 1,5 ponto. Já atualizei no sistema.
            </p>
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <GlassInput aria-label="Mensagem" placeholder="Escreva uma mensagem…" />
            </div>
            <GlassButton aria-label="Enviar">
              <Send className="size-4" aria-hidden="true" />
            </GlassButton>
          </div>
        </GlassCard>
      </Section>

      <Section title="Busca">
        <GlassCard className="flex items-center gap-3">
          <Search className="size-5 text-slate-400" aria-hidden="true" />
          <p className="text-sm text-slate-400">
            Ícones via <code className="text-slate-200">lucide-react</code>, sempre com{' '}
            <code className="text-slate-200">aria-hidden</code> quando decorativos.
          </p>
        </GlassCard>
      </Section>
    </div>
  );
}
