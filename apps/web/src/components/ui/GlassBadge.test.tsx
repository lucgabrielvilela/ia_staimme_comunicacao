import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GlassBadge } from './GlassBadge';
import { GlassCard } from './GlassCard';

describe('GlassBadge', () => {
  it('usa o tom ciano por padrão', () => {
    render(<GlassBadge>Aberto</GlassBadge>);
    expect(screen.getByText('Aberto')).toHaveClass('text-cyan-300');
  });

  it('aplica o tom informado', () => {
    render(<GlassBadge tone="rose">Atrasado</GlassBadge>);
    expect(screen.getByText('Atrasado')).toHaveClass('text-rose-300');
  });
});

describe('GlassCard', () => {
  it('permite sobrescrever classes sem conflito (padding)', () => {
    render(<GlassCard className="p-2">Conteúdo</GlassCard>);
    const card = screen.getByText('Conteúdo');
    expect(card).toHaveClass('p-2');
    expect(card).not.toHaveClass('p-6');
  });
});
