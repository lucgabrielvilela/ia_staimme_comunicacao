import type { ReactNode } from 'react';
import { Mail, MessageCircle } from 'lucide-react';

const AUTHOR = 'Lucas Vilela';
const EMAIL = 'lucas.gvilela@outlook.com';
const WHATSAPP = { number: '5587991009251', label: '(87) 99100-9251' };
const GITHUB = 'https://github.com/lucgabrielvilela';
const LINKEDIN = 'https://www.linkedin.com/in/lucgabrielvilela/';

/** Marcas do LinkedIn e do GitHub (o lucide não traz ícones de marcas). */
function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

function Contact({ href, icon, children }: { href: string; icon: ReactNode; children: ReactNode }) {
  const external = href.startsWith('http');
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className="inline-flex items-center gap-2 rounded-full bg-pane px-3.5 py-2 text-sm text-fg-muted ring-1 ring-ink/[0.07] transition hover:-translate-y-0.5 hover:text-leaf hover:ring-leaf/40 dark:ring-white/[0.08]"
    >
      <span className="text-leaf">{icon}</span>
      {children}
    </a>
  );
}

/** Rodapé com o autor do projeto e os contatos. */
export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-6xl px-4 pt-4 pb-8 sm:px-6">
      <div className="flex flex-col gap-6 border-t border-ink/10 pt-7 dark:border-white/[0.08]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex max-w-sm flex-col gap-2">
            <div className="flex items-center gap-2 font-display text-base font-semibold tracking-tight text-fg">
              <img src="/logo.png" alt="" width={24} height={24} className="size-6 rounded-md" />
              StAimme
            </div>
            <p className="text-sm text-fg-subtle">
              Comunicação entre alunos e professores, com avaliação de atendimento por IA.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 md:items-end">
            <span className="text-xs font-medium tracking-wide text-fg-subtle uppercase">
              Fale comigo
            </span>
            <div className="flex flex-wrap gap-2">
              <Contact href={`mailto:${EMAIL}`} icon={<Mail className="size-4" />}>
                {EMAIL}
              </Contact>
              <Contact
                href={`https://wa.me/${WHATSAPP.number}`}
                icon={<MessageCircle className="size-4" />}
              >
                {WHATSAPP.label}
              </Contact>
              <Contact href={LINKEDIN} icon={<LinkedInIcon />}>
                LinkedIn
              </Contact>
              <Contact href={GITHUB} icon={<GitHubIcon />}>
                GitHub
              </Contact>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1 text-xs text-fg-subtle sm:flex-row sm:justify-between">
          <span>
            © {new Date().getFullYear()} {AUTHOR} · Projeto de portfólio com dados fictícios
          </span>
          <span>Feito com React, TypeScript e Node.js · IA via Gemini API</span>
        </div>
      </div>
    </footer>
  );
}
