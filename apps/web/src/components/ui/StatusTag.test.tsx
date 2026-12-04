import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card } from './Card';
import { StatusTag } from './StatusTag';

describe('StatusTag', () => {
  it('mostra o texto e um marcador decorativo com o tom padrão', () => {
    const { container } = render(<StatusTag>Aberto</StatusTag>);
    expect(screen.getByText('Aberto')).toBeInTheDocument();
    const marker = container.querySelector('[aria-hidden="true"]');
    expect(marker).toHaveAttribute('data-tone', 'leaf');
  });

  it('aplica o tom informado', () => {
    const { container } = render(<StatusTag tone="danger">Atrasado</StatusTag>);
    expect(container.querySelector('[data-tone]')).toHaveClass('bg-danger');
  });
});

describe('Card', () => {
  it('permite sobrescrever classes sem conflito (padding)', () => {
    render(<Card className="p-2">Conteúdo</Card>);
    const card = screen.getByText('Conteúdo');
    expect(card).toHaveClass('p-2');
    expect(card).not.toHaveClass('p-6');
  });

  it('aplica a faixa lateral na variante accent', () => {
    render(<Card variant="accent">Destaque</Card>);
    expect(screen.getByText('Destaque')).toHaveClass('border-l-leaf');
  });
});
