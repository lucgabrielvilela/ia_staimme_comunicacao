import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from './App';
import { signInAs, STUDENT, TEACHER } from './test/session';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('rotas protegidas', () => {
  afterEach(() => {
    signInAs(null);
    vi.unstubAllGlobals();
  });

  it('sem sessão, manda para o login', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('[]')));
    signInAs(null);
    renderAt('/professor');
    expect(
      await screen.findByRole('heading', { name: 'Bem-vindo ao StAimme' }),
    ).toBeInTheDocument();
  });

  it('mostra a página inicial do perfil logado', () => {
    signInAs(TEACHER);
    renderAt('/professor');
    expect(screen.getByRole('heading', { name: 'Olá, Ana' })).toBeInTheDocument();
    expect(screen.getByText('Caixa de entrada')).toBeInTheDocument();
  });

  it('perfil sem acesso volta para a própria página', () => {
    signInAs(STUDENT);
    renderAt('/secretaria');
    expect(screen.getByRole('heading', { name: 'Olá, Lucas' })).toBeInTheDocument();
    expect(screen.getByText('Meus chamados')).toBeInTheDocument();
  });

  it('a raiz redireciona para a página do perfil', () => {
    signInAs(STUDENT);
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'Olá, Lucas' })).toBeInTheDocument();
  });

  it('rota desconhecida mostra 404', () => {
    renderAt('/nao-existe');
    expect(screen.getByText('Esta página não existe.')).toBeInTheDocument();
  });
});
