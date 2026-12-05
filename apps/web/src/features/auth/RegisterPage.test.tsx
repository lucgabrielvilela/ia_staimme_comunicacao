import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { json, mockApi, renderWithProviders } from '../../test/render';
import { signInAs, STUDENT } from '../../test/session';
import { RegisterPage } from './RegisterPage';

function renderPage() {
  return renderWithProviders(
    <Routes>
      <Route path="/cadastro" element={<RegisterPage />} />
      <Route path="/aluno" element={<p>Página do aluno</p>} />
    </Routes>,
    { path: '/cadastro' },
  );
}

async function fillForm() {
  await userEvent.type(screen.getByLabelText('Nome completo'), 'Lucas Vilela');
  await userEvent.type(screen.getByLabelText('E-mail'), 'lucas@x.br');
  await userEvent.selectOptions(screen.getByLabelText('Curso'), 'CienciaComputacao');
  await userEvent.selectOptions(screen.getByLabelText('Período'), '6');
  await userEvent.type(screen.getByLabelText('Senha'), 'senha-forte');
}

describe('RegisterPage', () => {
  afterEach(() => {
    signInAs(null);
    vi.unstubAllGlobals();
  });

  it('o período só libera depois do curso e respeita o limite dele', async () => {
    renderPage();
    expect(screen.getByLabelText('Período')).toBeDisabled();
    await userEvent.selectOptions(screen.getByLabelText('Curso'), 'CienciaComputacao');
    expect(screen.getByLabelText('Período')).toBeEnabled();
    expect(screen.getAllByRole('option', { name: /º período/ })).toHaveLength(8);
  });

  it('cria a conta com a turma e entra', async () => {
    const fetchMock = mockApi({
      'POST /api/auth/register': () =>
        json({ token: 'tk', user: { ...STUDENT, name: 'Lucas Vilela', period: 6 } }, 201),
    });
    renderPage();
    await fillForm();
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }));

    expect(await screen.findByText('Página do aluno')).toBeInTheDocument();
    const body = JSON.parse(fetchMock.mock.calls[0]![1]!.body as string);
    expect(body).toMatchObject({ name: 'Lucas Vilela', course: 'CienciaComputacao', period: '6' });
  });

  it('mostra o erro de cada campo vindo da API', async () => {
    mockApi({
      'POST /api/auth/register': () =>
        json(
          { error: 'Já existe uma conta com este e-mail', fields: { email: 'E-mail já usado' } },
          400,
        ),
    });
    renderPage();
    await fillForm();
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(await screen.findByText('E-mail já usado')).toBeInTheDocument();
  });
});
