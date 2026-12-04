import { useState } from 'react';
import type { TeacherInvite } from '@staimme/shared';
import { Check, Copy, X } from 'lucide-react';
import { Button, Card } from '../../components/ui';

/** Mostra o código de primeiro acesso recém-gerado para a secretaria repassar. */
export function InviteCode({ invite, onClose }: { invite: TeacherInvite; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const expires = new Date(invite.expiresAt).toLocaleDateString('pt-BR');

  async function copy() {
    await navigator.clipboard.writeText(invite.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Card
      variant="highlight"
      role="status"
      className="flex flex-col gap-4 sm:flex-row sm:items-center"
    >
      <div className="flex-1">
        <p className="text-sm text-fg-muted">
          Código de primeiro acesso de <span className="text-fg">{invite.teacher.name}</span>
        </p>
        <p className="font-mono text-3xl tracking-[0.3em] text-leaf">{invite.code}</p>
        <p className="text-xs text-fg-subtle">
          Válido até {expires}. Ele só aparece agora: repasse ao professor, que vai usá-lo em
          “Primeiro acesso”.
        </p>
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={copy}>
          {copied ? (
            <Check className="size-4" aria-hidden="true" />
          ) : (
            <Copy className="size-4" aria-hidden="true" />
          )}
          {copied ? 'Copiado' : 'Copiar'}
        </Button>
        <Button variant="ghost" size="sm" aria-label="Fechar" onClick={onClose}>
          <X className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}
