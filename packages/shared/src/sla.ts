export type SlaStatus = 'ok' | 'warning' | 'overdue';

const HOUR = 60 * 60 * 1000;

/** Prazo de resposta: atenção após 24h sem resposta, atrasado após 48h. */
export function slaStatus(
  createdAt: string | Date,
  firstResponseAt: string | Date | null,
  now = new Date(),
): SlaStatus {
  if (firstResponseAt) return 'ok';
  const waiting = now.getTime() - new Date(createdAt).getTime();
  if (waiting > 48 * HOUR) return 'overdue';
  if (waiting > 24 * HOUR) return 'warning';
  return 'ok';
}

/** Horas entre a abertura e a primeira resposta do professor. */
export function responseHours(
  createdAt: string | Date,
  firstResponseAt: string | Date | null,
): number | null {
  if (!firstResponseAt) return null;
  return (new Date(firstResponseAt).getTime() - new Date(createdAt).getTime()) / HOUR;
}
