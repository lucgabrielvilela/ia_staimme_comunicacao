import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '../stores/auth';
import { signInAs, STUDENT, TEACHER } from '../test/session';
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

  it('agrupa os perfis de demonstração por papel', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json([STUDENT, TEACHER])));
    renderLogin();
    const alunos = await screen.findByRole('list', { name: 'Perfis de Aluno' });
    expect(alunos).toHaveTextContent('Lucas Ferreira');
    expect(alunos).toHaveTextContent('ADS · 3º período');
    expect(screen.getByRole('list', { name: 'Perfis de Professor' })).toHaveTextContent(
      'Profa. Ana Lima',
    );
  });

  it('entra com um clique e vai para a página do perfil', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json([STUDENT]))
      .mockResolvedValueOnce(json({ token: 'tk', user: STUDENT }));
    vi.stubGlobal('fetch', fetchMock);
    renderLogin();

    await userEvent.click(await screen.findByRole('button', { name: /Lucas Ferreira/ }));

    expect(await screen.findByText('Página do aluno')).toBeInTheDocument();
    expect(useAuthStore.getState().token).toBe('tk');
    expect(fetchMock).toHaveBeenLastCalledWith(
      '/api/auth/login',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('mostra o erro quando a API falha', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({ error: 'Servidor fora do ar' }, 500)));
    renderLogin();
    expect(await screen.findByRole('alert')).toHaveTextContent('Servidor fora do ar');
  });
});
