import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import { ISSUE_CATEGORIES, ROLE_INFO, type ConversationDetail } from '@staimme/shared';
import { ArrowLeft, Send, Star } from 'lucide-react';
import { Button, Card } from '../../components/ui';
import { cn } from '../../lib/cn';
import { firstName, formatClock, formatDay } from '../../lib/format';
import { useAuthStore } from '../../stores/auth';
import { useCloseConversation, useConversation, useSendFeedback, useSendMessage } from './api';
import { ConversationStatus } from './ConversationStatus';
import { EvaluationCard } from './EvaluationCard';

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
                : 'border-ink/10 text-fg-muted hover:text-fg',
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
    // Rola só a caixa de mensagens, sem mexer na página.
    const box = bottom.current?.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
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
    <div className="mx-auto flex max-w-3xl flex-col gap-3 pt-2">
      {/* Barra fina no topo, como em apps de mensagem. */}
      <div className="glass sticky top-[7.75rem] md:top-[5rem] z-10 dark:bg-[linear-gradient(180deg,rgb(36_42_38/0.6),rgb(25_30_27/0.5))] flex items-center gap-2 rounded-2xl py-2 pr-2.5 pl-1.5">
        <Link
          to={ROLE_INFO[user.role].home}
          aria-label="Voltar aos chamados"
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-leaf transition-colors hover:bg-ink/[0.06]"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col">
          <h1 className="truncate text-[0.9375rem] leading-tight font-semibold">
            {c.suggestedTopic}
          </h1>
          <p className="flex min-w-0 items-center gap-2 text-xs text-fg-muted">
            <span className="truncate">
              {c.discipline.name} · {c.classGroup}
              <span className="hidden sm:inline"> · {ISSUE_CATEGORIES[c.category].label}</span>
            </span>
            <ConversationStatus conversation={c} className="shrink-0 gap-1.5 text-xs" />
          </p>
        </div>
        {isTeacher && c.status !== 'closed' && (
          <Button
            variant="secondary"
            size="sm"
            className="h-8 shrink-0 px-3 text-xs"
            aria-label="Encerrar atendimento"
            disabled={!c.firstResponseAt}
            title={c.firstResponseAt ? undefined : 'Responda o aluno antes de encerrar'}
            loading={close.isPending}
            onClick={() => close.mutate()}
          >
            Encerrar
          </Button>
        )}
      </div>

      {/* Altura presa à tela: mensagens longas rolam dentro da caixa, sem esticar a página. */}
      {/* No escuro a área de leitura é plana e opaca: sem vidro, sem sombra, para não cansar a vista. */}
      <Card className="flex max-h-[calc(100dvh-17.75rem)] min-h-40 flex-col gap-1 overflow-y-auto overscroll-contain p-3 sm:p-4 md:max-h-[calc(100dvh-16.75rem)] dark:border-white/[0.06] dark:bg-surface dark:bg-none dark:shadow-none dark:backdrop-blur-none">
        <ol className="flex flex-col gap-1" aria-label="Mensagens">
          {c.messages.map((m, i) => {
            // O lado depende de quem está vendo: as minhas à direita, as recebidas à esquerda.
            const mine = m.senderId === user.id;
            const prev = c.messages[i - 1];
            const day = formatDay(m.createdAt);
            const newDay = !prev || formatDay(prev.createdAt) !== day;
            const firstOfGroup = newDay || prev?.senderId !== m.senderId;
            const author = m.senderId === c.teacher.id ? c.teacher : c.student;
            return (
              <li key={m.id} className="flex flex-col">
                {newDay && (
                  <div className="my-3 flex items-center gap-3 text-xs font-medium text-fg-muted">
                    <span className="h-px flex-1 bg-ink/10" />
                    {day}
                    <span className="h-px flex-1 bg-ink/10" />
                  </div>
                )}
                {firstOfGroup && (
                  <span
                    className={cn(
                      'mt-2 mb-1 px-1 text-xs text-fg-muted',
                      mine ? 'self-end' : 'self-start',
                    )}
                  >
                    <span className="font-semibold text-fg">
                      {mine ? 'Você' : firstName(author.name)}
                    </span>{' '}
                    · {formatClock(m.createdAt)}
                  </span>
                )}
                <div
                  data-side={mine ? 'right' : 'left'}
                  title={formatClock(m.createdAt)}
                  className={cn(
                    'max-w-[85%] animate-pop rounded-xl border sm:max-w-[75%] px-3.5 py-2 text-[0.9375rem] leading-snug whitespace-pre-wrap [overflow-wrap:anywhere] dark:leading-relaxed',
                    mine
                      ? 'self-end border-leaf/25 bg-leaf/10 text-fg dark:border-transparent dark:bg-[#24402a] dark:text-white'
                      : 'self-start border-ink/10 bg-pane text-fg dark:border-transparent dark:bg-[#252b28] dark:text-white',
                  )}
                >
                  {m.content}
                </div>
              </li>
            );
          })}
        </ol>
        <div ref={bottom} />
      </Card>

      {c.status !== 'closed' && (
        <form onSubmit={onSubmit} className="flex flex-col gap-2">
          <div className="glass flex items-end gap-2 rounded-2xl p-2 dark:shadow-none">
            <textarea
              aria-label="Mensagem"
              rows={1}
              placeholder={`Mensagem para ${firstName(other.name)}`}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) onSubmit(e);
              }}
              className="field-sizing-content max-h-40 min-h-10 flex-1 resize-none bg-transparent px-3 py-2 text-[0.9375rem] text-fg placeholder:text-fg-muted focus:outline-none"
            />
            <Button
              type="submit"
              aria-label="Enviar"
              className="size-10 shrink-0 rounded-full p-0"
              loading={send.isPending}
              disabled={!text.trim()}
            >
              {!send.isPending && <Send className="size-4" aria-hidden="true" />}
            </Button>
          </div>
          <span className="hidden px-2 text-xs text-fg-muted md:block">
            Enter envia · Shift + Enter quebra a linha
          </span>
          {(send.error ?? close.error) && (
            <p role="alert" className="text-sm text-danger">
              {(send.error ?? close.error)!.message}
            </p>
          )}
        </form>
      )}

      {c.status === 'closed' &&
        (isTeacher ? <EvaluationCard conversation={c} /> : <Feedback conversation={c} />)}
    </div>
  );
}
