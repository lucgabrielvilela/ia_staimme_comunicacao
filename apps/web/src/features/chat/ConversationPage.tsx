import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import { ISSUE_CATEGORIES, ROLE_INFO, type ConversationDetail } from '@staimme/shared';
import { ArrowLeft, Send, Star } from 'lucide-react';
import { Button, Card, Textarea } from '../../components/ui';
import { cn } from '../../lib/cn';
import { formatTime } from '../../lib/format';
import { useAuthStore } from '../../stores/auth';
import { useCloseConversation, useConversation, useSendFeedback, useSendMessage } from './api';
import { ConversationStatus } from './ConversationStatus';

const CRITERIA = [
  ['relevance', 'Relevância', '30%'],
  ['clarity', 'Clareza', '25%'],
  ['helpfulness', 'Utilidade', '30%'],
  ['cordiality', 'Cordialidade', '15%'],
] as const;

function Evaluation({ conversation }: { conversation: ConversationDetail }) {
  const e = conversation.evaluation;
  if (!e) return null;
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-medium">Avaliação do atendimento</h2>
        {e.provider && (
          <span className="text-xs text-fg-subtle">
            {e.provider === 'gemini' ? 'Gemini' : 'avaliador local'}
          </span>
        )}
      </div>
      {e.status === 'pending' && (
        <p className="text-sm text-fg-muted">A IA está avaliando o atendimento…</p>
      )}
      {e.status === 'failed' && (
        <p className="text-sm text-fg-muted">A avaliação falhou e será tentada de novo.</p>
      )}
      {e.status === 'done' && e.criteria && (
        <>
          <div className="flex items-end gap-3">
            <span className="font-display text-4xl font-semibold text-leaf">
              {e.aiScore?.toFixed(1)}
            </span>
            <span className="pb-1 text-sm text-fg-muted">nota da IA (0–100)</span>
          </div>
          <dl className="grid gap-3 sm:grid-cols-2">
            {CRITERIA.map(([key, label, weight]) => (
              <div key={key} className="flex flex-col gap-1.5">
                <dt className="flex justify-between text-xs text-fg-muted">
                  <span>
                    {label} <span className="text-fg-subtle">· peso {weight}</span>
                  </span>
                  <span className="text-fg">{e.criteria![key]}</span>
                </dt>
                <dd className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full bg-leaf"
                    style={{ width: `${e.criteria![key]}%` }}
                  />
                </dd>
              </div>
            ))}
          </dl>
          {e.rationale && (
            <p className="border-l-2 border-leaf/40 pl-3 text-sm text-fg-muted">{e.rationale}</p>
          )}
        </>
      )}
    </Card>
  );
}

function Feedback({ conversation }: { conversation: ConversationDetail }) {
  const send = useSendFeedback(conversation.id);
  const [rating, setRating] = useState(conversation.feedback?.rating ?? 0);
  const [resolved, setResolved] = useState(conversation.feedback?.resolved ?? true);

  if (conversation.feedback) {
    return (
      <Card className="flex items-center justify-between gap-4">
        <p className="text-sm text-fg-muted">Obrigado por avaliar o atendimento.</p>
        <span className="flex gap-0.5" aria-label={`${conversation.feedback.rating} de 5 estrelas`}>
          {Array.from({ length: 5 }, (_, i) => (
            <Star
              key={i}
              aria-hidden="true"
              className={cn(
                'size-4',
                i < conversation.feedback!.rating ? 'fill-leaf text-leaf' : 'text-fg-subtle',
              )}
            />
          ))}
        </span>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="font-medium">Como foi o atendimento?</h2>
      <div className="flex gap-2" role="radiogroup" aria-label="Resolveu sua dúvida?">
        {[true, false].map((value) => (
          <button
            key={String(value)}
            type="button"
            role="radio"
            aria-checked={resolved === value}
            onClick={() => setResolved(value)}
            className={cn(
              'rounded-xl border px-4 py-2 text-sm transition-colors',
              resolved === value
                ? 'border-leaf/50 bg-leaf/15'
                : 'border-white/10 text-fg-muted hover:text-fg',
            )}
          >
            {value ? 'Resolveu' : 'Não resolveu'}
          </button>
        ))}
      </div>
      <div className="flex gap-1" role="radiogroup" aria-label="Nota">
        {Array.from({ length: 5 }, (_, i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={rating === i + 1}
            aria-label={`${i + 1} estrela${i ? 's' : ''}`}
            onClick={() => setRating(i + 1)}
            className="rounded-lg p-1 transition-transform hover:scale-110"
          >
            <Star
              className={cn('size-7', i < rating ? 'fill-leaf text-leaf' : 'text-fg-subtle')}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
      <Button
        className="w-fit"
        disabled={!rating}
        loading={send.isPending}
        onClick={() => send.mutate({ rating, resolved })}
      >
        Enviar avaliação
      </Button>
    </Card>
  );
}

export function ConversationPage() {
  const { id = '' } = useParams();
  const user = useAuthStore((s) => s.user)!;
  const { data: c, isPending, error } = useConversation(id);
  const send = useSendMessage(id);
  const close = useCloseConversation(id);
  const [text, setText] = useState('');
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'end' });
  }, [c?.messages.length]);

  if (isPending) return <p className="py-10 text-fg-muted">Carregando…</p>;
  if (error) return <p className="py-10 text-danger">{error.message}</p>;

  const isTeacher = user.id === c.teacher.id;
  const other = isTeacher ? c.student : c.teacher;

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    send.mutate(text, { onSuccess: () => setText('') });
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <div className="flex flex-col gap-2 pt-4">
        <Link
          to={ROLE_INFO[user.role].home}
          className="flex w-fit items-center gap-1.5 text-sm text-fg-muted hover:text-fg"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Voltar
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight">
              {c.suggestedTopic}
            </h1>
            <p className="text-sm text-fg-muted">
              {c.discipline.name} · {c.classGroup} · {ISSUE_CATEGORIES[c.category].label}
            </p>
          </div>
          <ConversationStatus conversation={c} />
        </div>
      </div>

      <Card variant="inset" className="flex flex-col gap-4 p-5">
        {c.messages.map((m) => {
          const mine = m.senderId === user.id;
          return (
            <div
              key={m.id}
              className={cn(
                'flex max-w-[85%] flex-col gap-1',
                mine ? 'self-end items-end' : 'self-start',
              )}
            >
              <span className="text-xs text-fg-subtle">
                {mine ? 'Você' : other.name} · {formatTime(m.createdAt)}
              </span>
              <p
                className={cn(
                  'rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap',
                  mine ? 'rounded-tr-md border border-leaf/25 bg-leaf/15' : 'glass rounded-tl-md',
                )}
              >
                {m.content}
              </p>
            </div>
          );
        })}
        <div ref={bottom} />
      </Card>

      {c.status !== 'closed' && (
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          <Textarea
            aria-label="Mensagem"
            rows={3}
            placeholder={`Responder ${other.name}…`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) onSubmit(e);
            }}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-fg-subtle">Ctrl + Enter para enviar</span>
            <div className="flex gap-2">
              {isTeacher && (
                <Button
                  variant="secondary"
                  disabled={!c.firstResponseAt}
                  title={c.firstResponseAt ? undefined : 'Responda o aluno antes de encerrar'}
                  loading={close.isPending}
                  onClick={() => close.mutate()}
                >
                  Encerrar atendimento
                </Button>
              )}
              <Button type="submit" loading={send.isPending} disabled={!text.trim()}>
                <Send className="size-4" aria-hidden="true" /> Enviar
              </Button>
            </div>
          </div>
          {(send.error ?? close.error) && (
            <p role="alert" className="text-sm text-danger">
              {(send.error ?? close.error)!.message}
            </p>
          )}
        </form>
      )}

      {c.status === 'closed' &&
        (isTeacher ? <Evaluation conversation={c} /> : <Feedback conversation={c} />)}
    </div>
  );
}
