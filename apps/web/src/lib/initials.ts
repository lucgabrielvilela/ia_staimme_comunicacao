/** Iniciais para avatar: "Profa. Ana Beatriz Lima" → "AL". */
export function initials(name: string): string {
  const parts = name
    .replace(/^(Prof\.|Profa\.)\s*/, '')
    .replace(/\s*\(.*\)$/, '')
    .split(' ')
    .filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? '') : '';
  return (first + last).toUpperCase();
}
