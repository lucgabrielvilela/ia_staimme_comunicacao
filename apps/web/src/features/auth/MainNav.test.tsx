import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MainNav } from './MainNav';
import { renderWithProviders } from '../../test/render';
import { signInAs, STUDENT, TEACHER } from '../../test/session';

describe('menu principal', () => {
  afterEach(() => signInAs(null));

  it('o professor tem atalho para o desempenho, com a página atual marcada', () => {
    signInAs(TEACHER);
    renderWithProviders(<MainNav />, { path: '/professor/desempenho' });
    expect(screen.getByRole('link', { name: 'Meu desempenho' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Caixa de entrada' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('o aluno vê os próprios atalhos', () => {
    signInAs(STUDENT);
    renderWithProviders(<MainNav />, { path: '/aluno' });
    expect(screen.getByRole('link', { name: 'Abrir chamado' })).toHaveAttribute(
      'href',
      '/aluno/novo',
    );
  });
});
