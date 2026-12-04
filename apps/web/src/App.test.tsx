import { screen } from '@testing-library/react';
import { monthKey } from '@staimme/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from './App';
import { mockApi, renderWithProviders } from './test/render';
import { signInAs, STUDENT, TEACHER } from './test/session';
import { DISCIPLINES, MY_SCORE, scoreRoute, SUMMARY } from './test/fixtures';

function renderAt(path: string) {
  return renderWithProviders(<AppRoutes />, { path });
}

describe('rotas e telas iniciais', () => {
  afterEach(() => {
    signInAs(null);
    vi.unstubAllGlobals();
  });

  it('sem sessão, manda para o login', async () => {
    mockApi({ 'GET /api/auth/demo-users': [] });
    renderAt('/professor');
    expect(
      await screen.findByRole('heading', { name: 'A voz do aluno, ouvida de verdade.' }),
    ).toBeInTheDocument();
  });

  it('o aluno vê os chamados e as disciplinas da turma', async () => {
    mockApi({ 'GET /api/me/disciplines': DISCIPLINES, 'GET /api/conversations': [SUMMARY] });
    signInAs(STUDENT);
    renderAt('/aluno');
    expect(await screen.findByRole('heading', { name: 'Olá, Lucas' })).toBeInTheDocument();
    expect(await screen.findByText('Revisão da nota da prova')).toBeInTheDocument();
    expect(screen.getByText('Atrasado (+48h)')).toBeInTheDocument();
    expect(screen.getAllByText('Banco de Dados').length).toBeGreaterThan(0);
  });

  it('o professor vê a caixa de entrada e o score do mês', async () => {
    mockApi({ 'GET /api/conversations': [SUMMARY], [scoreRoute]: MY_SCORE });
    signInAs(TEACHER);
    renderAt('/professor');
    expect(await screen.findByText('Revisão da nota da prova')).toBeInTheDocument();
    expect(await screen.findByText('885')).toBeInTheDocument();
    expect(screen.getByText('R$ 300,00')).toBeInTheDocument();
  });

  it('a secretaria vê o ranking de bônus', async () => {
    mockApi({
      [`GET /api/secretaria/bonus?month=${monthKey()}`]: [
        {
          ...MY_SCORE,
          teacher: { id: 'u-prof', name: 'Profa. Ana Lima', email: 'a@x' },
          proposal: null,
        },
      ],
    });
    signInAs({ ...TEACHER, id: 'u-sec', name: 'Renata', role: 'secretary' });
    renderAt('/secretaria');
    expect(await screen.findByText('Profa. Ana Lima')).toBeInTheDocument();
    expect(screen.getByText('Pendente')).toBeInTheDocument();
  });

  it('perfil sem acesso volta para a própria página', async () => {
    mockApi({ 'GET /api/me/disciplines': [], 'GET /api/conversations': [] });
    signInAs(STUDENT);
    renderAt('/secretaria/gestao');
    expect(await screen.findByRole('heading', { name: 'Olá, Lucas' })).toBeInTheDocument();
  });

  it('rota desconhecida mostra 404', async () => {
    renderAt('/nao-existe');
    expect(await screen.findByText('Esta página não existe.')).toBeInTheDocument();
  });
});
