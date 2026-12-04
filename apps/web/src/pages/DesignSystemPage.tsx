import type { ReactNode } from 'react';
import { COURSES, ISSUE_CATEGORIES } from '@staimme/shared';
import { ArrowRight, Send } from 'lucide-react';
import { Button, Card, Input, StatusTag, type StatusTone } from '../components/ui';

const STATUSES: { label: string; tone: StatusTone; hint: string }[] = [
  { label: 'Aberto', tone: 'leaf', hint: 'Aguardando o professor' },
  { label: 'Respondido', tone: 'ink', hint: 'Professor já respondeu' },
  { label: 'Sem resposta 24h', tone: 'alert', hint: 'Atenção ao prazo' },
  { label: 'Sem resposta 48h', tone: 'danger', hint: 'Prazo estourado' },
  { label: 'Encerrado', tone: 'muted', hint: 'Avaliado pela IA' },
];

const PALETTE = [
  { name: 'Ink', hex: '#1E2B16', className: 'bg-ink' },
  { name: 'Leaf', hex: '#7FB069', className: 'bg-leaf' },
  { name: 'Sage', hex: '#BFD693', className: 'bg-sage' },
  { name: 'Mint', hex: '#CBE9BE', className: 'bg-mint' },
  { name: 'Cream', hex: '#DFE9A8', className: 'bg-cream' },
  { name: 'White', hex: '#FFFFFF', className: 'bg-white border border-line' },
];

function Section({
  index,
  title,
  children,
}: {
  index: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-6 border-t border-line pt-8 md:grid-cols-[180px_1fr]">
      <header className="flex items-baseline gap-3 md:flex-col md:gap-1">
        <span className="font-display text-sm text-leaf-strong">{index}</span>
        <h2 className="font-display text-xl font-semibold">{title}</h2>
      </header>
      <div>{children}</div>
    </section>
  );
}

export function DesignSystemPage() {
  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-3">
        <p className="text-xs font-semibold tracking-[0.12em] text-leaf-strong uppercase">
          Sprint 1 · Design System
        </p>
        <h1 className="max-w-2xl font-display text-4xl leading-tight font-semibold sm:text-5xl">
          Dúvida enviada, atendimento <em className="text-leaf-strong">medido</em>.
        </h1>
        <p className="max-w-xl text-ink-soft">
          A base visual do StAimme: tons de verde sobre branco, contornos firmes e componentes
          feitos para serem lidos rápido.
        </p>
      </div>

      <Section index="01" title="Paleta">
        <div className="grid grid-cols-3 gap-px border border-line bg-line sm:grid-cols-6">
          {PALETTE.map((c) => (
            <div key={c.name} className="flex flex-col bg-white">
              <div className={`h-20 ${c.className}`} />
              <div className="px-3 py-2">
                <p className="text-sm font-semibold">{c.name}</p>
                <p className="font-mono text-xs text-ink-soft">{c.hex}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section index="02" title="Botões">
        <div className="flex flex-wrap items-center gap-4">
          <Button>
            Enviar resposta <Send className="size-4" aria-hidden="true" />
          </Button>
          <Button variant="secondary">Ver turma</Button>
          <Button variant="danger">Encerrar chamado</Button>
          <Button loading>Salvando</Button>
          <Button disabled>Desabilitado</Button>
          <Button variant="ghost">
            Ver histórico <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </Section>

      <Section index="03" title="Status">
        <ul className="divide-y divide-line border-y border-line">
          {STATUSES.map((s) => (
            <li key={s.label} className="flex items-center justify-between py-3">
              <StatusTag tone={s.tone}>{s.label}</StatusTag>
              <span className="text-sm text-ink-soft">{s.hint}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section index="04" title="Campos">
        <div className="grid gap-5 sm:grid-cols-3">
          <Input label="Buscar chamado" placeholder="Ex.: revisão de nota" />
          <Input label="E-mail" hint="Use o e-mail institucional" type="email" />
          <Input label="Matrícula" defaultValue="abc" error="Somente números" />
        </div>
      </Section>

      <Section index="05" title="Cursos">
        <div className="grid gap-4 md:grid-cols-3">
          {Object.values(COURSES).map((course) => (
            <Card key={course.code} variant="accent" className="flex flex-col gap-4">
              <div className="flex items-start justify-between">
                <span className="font-mono text-xs text-ink-soft">{course.code}</span>
                <span className="font-display text-4xl leading-none font-semibold text-leaf-strong">
                  {course.periods}
                </span>
              </div>
              <div>
                <h3 className="font-semibold">{course.label}</h3>
                <p className="text-sm text-ink-soft">períodos · noturno</p>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      <Section index="06" title="Atendimento">
        <Card className="flex flex-col gap-0 p-0">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <p className="font-semibold">Banco de Dados — ADS-N3</p>
              <p className="text-xs text-ink-soft">{ISSUE_CATEGORIES.nota_prova.label}</p>
            </div>
            <StatusTag tone="ink">Respondido</StatusTag>
          </div>
          <div className="flex flex-col gap-4 bg-mint/20 px-5 py-6 text-sm">
            <div className="max-w-md self-start">
              <p className="mb-1 text-xs font-semibold text-ink-soft">Lucas Ferreira · 19:42</p>
              <p className="border border-line bg-white px-4 py-2.5">
                Professora, posso pedir revisão da questão 3 da prova?
              </p>
            </div>
            <div className="max-w-md self-end text-right">
              <p className="mb-1 text-xs font-semibold text-ink-soft">Profa. Fernanda · 20:05</p>
              <p className="border-r-4 border-leaf bg-sage/50 px-4 py-2.5 text-left">
                Pode sim! Revisei e a questão vale 1,5 ponto. Já atualizei no sistema.
              </p>
            </div>
          </div>
          <div className="flex items-end gap-3 border-t border-line px-5 py-4">
            <div className="flex-1">
              <Input aria-label="Mensagem" placeholder="Escreva uma mensagem…" />
            </div>
            <Button aria-label="Enviar">
              <Send className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </Card>
      </Section>
    </div>
  );
}
