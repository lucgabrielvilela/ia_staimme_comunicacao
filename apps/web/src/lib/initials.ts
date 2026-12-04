/** Iniciais para avatar: "Profa. Ana Beatriz Lima" → "AL". */
export function initials(name: string): string {
  // Ignora o que vem entre parênteses, como em "Renata Gomes (Secretaria)".
  const paren = name.indexOf('(');
  const parts = (paren === -1 ? name : name.slice(0, paren))
    .replace(/^(Prof\.|Profa\.)\s*/, '')
    .split(' ')
    .filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? '') : '';
  return (first + last).toUpperCase();
}
