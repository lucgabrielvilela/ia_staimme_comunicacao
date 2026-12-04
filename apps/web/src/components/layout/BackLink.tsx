import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';

/** Botão de voltar com área de clique grande e destino explícito no texto. */
export function BackLink({ to, label = 'Voltar' }: { to: string; label?: string }) {
  return (
    <Link
      to={to}
      className="glass group inline-flex h-10 w-fit items-center gap-2 rounded-xl pr-4 pl-3 text-sm font-medium text-fg transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf"
    >
      <ArrowLeft
        className="size-[18px] text-leaf transition-transform group-hover:-translate-x-0.5"
        aria-hidden="true"
      />
      {label}
    </Link>
  );
}
