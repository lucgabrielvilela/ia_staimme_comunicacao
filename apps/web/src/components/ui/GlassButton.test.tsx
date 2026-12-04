import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { GlassButton } from './GlassButton';

describe('GlassButton', () => {
  it('dispara onClick ao ser clicado', async () => {
    const onClick = vi.fn();
    render(<GlassButton onClick={onClick}>Enviar</GlassButton>);
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('usa type="button" por padrão para não submeter formulários sem querer', () => {
    render(<GlassButton>Ok</GlassButton>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  it('fica desabilitado e marcado como ocupado durante o loading', async () => {
    const onClick = vi.fn();
    render(
      <GlassButton loading onClick={onClick}>
        Salvando
      </GlassButton>,
    );
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
