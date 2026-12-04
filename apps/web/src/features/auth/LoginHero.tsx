import { Sparkles } from 'lucide-react';

/**
 * Painel de apresentação do login: verde com manchas de luz em movimento e uma
 * conversa de exemplo que mostra o fluxo (pergunta → resposta → nota da IA).
 * As cores são fixas (não seguem o tema), porque o painel é sempre verde; no
 * escuro só o gradiente fica mais profundo, para combinar com o grafite.
 */
export function LoginHero() {
  return (
    <section className="relative isolate flex h-full flex-col justify-between gap-6 overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#264d1d] via-[#3f772f] to-[#62a14a] p-7 text-white shadow-[0_24px_60px_-28px_#264d1d] dark:from-[#14281a] dark:via-[#255024] dark:to-[#4a8a3c] dark:shadow-[0_24px_60px_-28px_rgb(0_0_0/0.8),inset_0_1px_0_rgb(255_255_255/0.08)] sm:p-9">
      {/* Luzes que se movem atrás do conteúdo. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="absolute -top-24 -left-16 size-72 animate-drift rounded-full bg-[#cbe9be]/35 blur-3xl dark:bg-[#cbe9be]/15" />
        <div className="absolute -right-20 bottom-0 size-80 animate-drift rounded-full bg-[#dfe9a8]/30 blur-3xl [animation-delay:-14s] dark:bg-[#dfe9a8]/15" />
        <div className="absolute top-1/3 left-1/2 size-56 animate-drift rounded-full bg-[#7fb069]/40 blur-3xl [animation-delay:-26s] dark:bg-[#7fb069]/30" />
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-sm text-white/75">IFPE — Campus Garanhuns · turno da noite</p>
        <h1 className="max-w-md font-display text-3xl leading-tight font-semibold tracking-tight text-balance lg:text-[2.5rem]">
          A voz do aluno, ouvida de verdade.
        </h1>
        <p className="max-w-md text-[0.9375rem] text-white/80">
          Dúvidas direto com o professor, organizadas por turma. Ao encerrar, a IA avalia o
          atendimento e o resultado vira score e bônus.
        </p>
      </div>

      {/* Conversa de exemplo, que surge aos poucos e flutua. */}
      <div aria-hidden="true" className="hidden animate-float flex-col gap-2.5 md:flex">
        <div className="max-w-[80%] animate-pop self-start rounded-2xl rounded-bl-md border border-white/20 bg-white/15 px-4 py-2.5 text-sm backdrop-blur-md [animation-delay:0.3s]">
          <span className="block text-xs text-white/70">Aluno · ADS-N3</span>
          Professora, pode revisar a questão 3 da prova?
        </div>
        <div className="max-w-[80%] animate-pop self-end rounded-2xl rounded-br-md bg-white px-4 py-2.5 text-sm text-[#142019] shadow-lg [animation-delay:1s]">
          <span className="block text-xs text-[#3e4b42]">Professora</span>
          Revisei com calma: você ganhou 0,5 ponto. Já atualizei no sistema!
        </div>
        <div className="flex animate-pop items-center gap-2 self-end rounded-full bg-[#1d3a16]/60 py-1.5 pr-3.5 pl-2.5 text-xs backdrop-blur-md [animation-delay:1.7s]">
          <Sparkles className="size-3.5 text-[#dfe9a8]" />
          Avaliação da IA <strong className="font-semibold text-[#dfe9a8]">92</strong>
        </div>
      </div>

      <dl className="hidden grid-cols-3 gap-4 border-t border-white/15 pt-5 text-sm tall:sm:grid">
        {[
          ['1', 'chamada de IA por atendimento'],
          ['0–1000', 'score mensal do professor'],
          ['R$ 500', 'bônus na faixa excelente'],
        ].map(([value, label]) => (
          <div key={label}>
            <dt className="font-display text-xl font-semibold">{value}</dt>
            <dd className="text-xs text-white/70">{label}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
