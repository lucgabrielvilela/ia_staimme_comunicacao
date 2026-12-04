import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '../../stores/auth';
import { signInAs, STUDENT, TEACHER } from '../../test/session';
import { LoginPage } from './LoginPage';

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status });
}

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/aluno" element={<p>Página do aluno</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('LoginPage', () => {
  afterEach(() => {
    signInAs(null);
    vi.unstubAllGlobals();
  });

  it('entra com e-mail e senha e vai para a página do perfil', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json([]))
      .mockResolvedValueOnce(json({ token: 'tk', user: STUDENT }));
    vi.stubGlobal('fetch', fetchMock);
    renderLogin();

    await userEvent.click(screen.getByRole('tab', { name: 'Entrar com e-mail' }));
    await userEvent.type(screen.getByLabelText('E-mail'), 'lucas@x.br');
    await userEvent.type(screen.getByLabelText('Senha'), 'senha-forte');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText('Página do aluno')).toBeInTheDocument();
    expect(useAuthStore.getState().token).toBe('tk');
    const [url, init] = fetchMock.mock.calls[1]!;
    expect(url).toBe('/api/auth/login');
    expect(JSON.parse(init.body)).toEqual({ email: 'lucas@x.br', password: 'senha-forte' });
  });

  it('mostra o erro de credenciais', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(json([]))
        .mockResolvedValueOnce(json({ error: 'E-mail ou senha incorretos' }, 401)),
    );
    renderLogin();
    await userEvent.click(screen.getByRole('tab', { name: 'Entrar com e-mail' }));
    await userEvent.type(screen.getByLabelText('E-mail'), 'x@x.br');
    await userEvent.type(screen.getByLabelText('Senha'), 'errada');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha incorretos');
  });

  it('o acesso de visitante separa os perfis em abas', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json([STUDENT, TEACHER])));
    renderLogin();
    expect(await screen.findByRole('list', { name: 'Perfis de Aluno' })).toHaveTextContent(
      'ADS · 3º período',
    );
    await userEvent.click(screen.getByRole('tab', { name: /Professor/ }));
    expect(screen.getByRole('list', { name: 'Perfis de Professor' })).toHaveTextContent(
      'Profa. Ana Lima',
    );
  });

  it('entra como visitante com um clique', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json([STUDENT]))
      .mockResolvedValueOnce(json({ token: 'tk', user: STUDENT }));
    vi.stubGlobal('fetch', fetchMock);
    renderLogin();

    await userEvent.click(await screen.findByRole('button', { name: /Lucas Ferreira/ }));

    expect(await screen.findByText('Página do aluno')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenLastCalledWith(
      '/api/auth/demo-login',
      expect.objectContaining({ method: 'POST' }),
    );
  });
});
