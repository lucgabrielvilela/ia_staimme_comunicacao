import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { ISSUE_CATEGORIES, ISSUE_CATEGORY_TYPES, type IssueCategory } from '@staimme/shared';
import { ArrowLeft } from 'lucide-react';
import { Button, Card, Input, Textarea } from '../../components/ui';
import { ApiError } from '../../lib/api';
import { cn } from '../../lib/cn';
import { useMyDisciplines } from '../../lib/disciplines';
import { useCreateConversation } from './api';

const chip = (active: boolean) =>
  cn(
    'rounded-xl border px-3.5 py-2 text-left text-sm transition-colors',
    active
      ? 'border-leaf/50 bg-leaf/15 text-fg'
      : 'border-white/10 bg-white/[0.03] text-fg-muted hover:border-white/20 hover:text-fg',
  );

const OTHER = '__outro__';

export function NewConversationPage() {
  const navigate = useNavigate();
  const disciplines = useMyDisciplines();
  const create = useCreateConversation();

  const [disciplineId, setDisciplineId] = useState('');
  const [category, setCategory] = useState<IssueCategory>('nota_prova');
  const [topic, setTopic] = useState<string>(ISSUE_CATEGORIES.nota_prova.suggestedTopics[0]);
  const [customTopic, setCustomTopic] = useState('');
  const [message, setMessage] = useState('');
  const fields = create.error instanceof ApiError ? create.error.fields : {};

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    create.mutate(
      { disciplineId, category, suggestedTopic: topic === OTHER ? customTopic : topic, message },
      { onSuccess: (c) => navigate(`/chamados/${c.id}`, { replace: true }) },
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex flex-col gap-2 py-4">
        <Link
          to="/aluno"
          className="flex w-fit items-center gap-1.5 text-sm text-fg-muted hover:text-fg"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Voltar
        </Link>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Novo chamado</h1>
        <p className="text-fg-muted">
          Escolha a disciplina e o assunto. A mensagem vai direto para o professor.
        </p>
      </div>

      <Card className="flex flex-col gap-3">
        <h2 className="font-medium">1. Disciplina</h2>
        {disciplines.isPending && <p className="text-sm text-fg-muted">Carregando…</p>}
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Disciplina">
          {disciplines.data?.map((d) => (
            <button
              key={d.id}
              type="button"
              role="radio"
              aria-checked={disciplineId === d.id}
              onClick={() => setDisciplineId(d.id)}
              className={chip(disciplineId === d.id)}
            >
              <span className="block font-medium text-fg">{d.name}</span>
              <span className="text-xs">{d.teacher.name}</span>
            </button>
          ))}
        </div>
        {fields.disciplineId && <p className="text-xs text-danger">{fields.disciplineId}</p>}
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="font-medium">2. Assunto</h2>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Categoria">
          {ISSUE_CATEGORY_TYPES.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={category === c}
              onClick={() => {
                setCategory(c);
                setTopic(ISSUE_CATEGORIES[c].suggestedTopics[0]);
              }}
              className={chip(category === c)}
            >
              {ISSUE_CATEGORIES[c].label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Assunto sugerido">
          {[...ISSUE_CATEGORIES[category].suggestedTopics, OTHER].map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={topic === t}
              onClick={() => setTopic(t)}
              className={cn(chip(topic === t), 'py-1.5 text-xs')}
            >
              {t === OTHER ? 'Outro assunto…' : t}
            </button>
          ))}
        </div>
        {topic === OTHER && (
          <Input
            aria-label="Assunto"
            placeholder="Escreva o assunto em poucas palavras"
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
            error={fields.suggestedTopic}
          />
        )}
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="font-medium">3. Mensagem</h2>
        <Textarea
          aria-label="Mensagem"
          rows={5}
          placeholder="Explique sua dúvida com os detalhes que o professor precisa."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          error={fields.message}
        />
        <div className="flex items-center gap-4">
          <Button type="submit" loading={create.isPending} disabled={!disciplineId}>
            Enviar chamado
          </Button>
          {create.error && !Object.keys(fields).length && (
            <p role="alert" className="text-sm text-danger">
              {create.error.message}
            </p>
          )}
        </div>
      </Card>
    </form>
  );
}
