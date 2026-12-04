import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Input } from './Input';

describe('Input', () => {
  it('associa o label ao campo', () => {
    render(<Input label="E-mail" />);
    expect(screen.getByLabelText('E-mail')).toBeInTheDocument();
  });

  it('mostra a dica ligada ao campo via aria-describedby', () => {
    render(<Input label="Matrícula" hint="Somente números" />);
    expect(screen.getByLabelText('Matrícula')).toHaveAccessibleDescription('Somente números');
  });

  it('marca o campo como inválido e mostra o erro no lugar da dica', () => {
    render(<Input label="E-mail" hint="Use o institucional" error="E-mail inválido" />);
    const input = screen.getByLabelText('E-mail');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('E-mail inválido');
    expect(screen.queryByText('Use o institucional')).not.toBeInTheDocument();
  });
});
