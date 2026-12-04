import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from './App';
import { mockApi, renderWithProviders } from './test/render';
import { signInAs, STUDENT, TEACHER } from './test/session';

const disciplines = [
  {
    id: 'd1',
    name: 'Banco de Dados',
    course: 'ADS',
    period: 3,
    classGroup: 'ADS-N3',
    teacher: { id: 'u-prof', name: 'Profa. Ana Lima' },
  },
];

function renderAt(path: string) {
  return renderWithProviders(<AppRoutes />, { path });
}

describe('rotas protegidas', () => {
  afterEach(() => {
    signInAs(null);
    vi.unstubAllGlobals();
  });

  it('sem sessão, manda para o login', async () => {
    mockApi({ 'GET /api/auth/demo-users': [] });
    renderAt('/professor');
    expect(
      await screen.findByRole('heading', { name: 'Bem-vindo ao StAimme' }),
    ).toBeInTheDocument();
  });

  it('o aluno vê as disciplinas da turma com o professor', async () => {
    mockApi({ 'GET /api/me/disciplines': disciplines });
    signInAs(STUDENT);
    renderAt('/aluno');
    expect(screen.getByRole('heading', { name: 'Olá, Lucas' })).toBeInTheDocument();
    expect(await screen.findByText('Banco de Dados')).toBeInTheDocument();
    expect(screen.getByText('Profa. Ana Lima')).toBeInTheDocument();
  });

  it('o professor vê as turmas agrupadas', async () => {
    mockApi({ 'GET /api/me/disciplines': disciplines });
    signInAs(TEACHER);
    renderAt('/professor');
    expect(await screen.findByText('ADS-N3')).toBeInTheDocument();
  });

  it('avisa quando a turma ainda não tem disciplinas', async () => {
    mockApi({ 'GET /api/me/disciplines': [] });
    signInAs(STUDENT);
    renderAt('/aluno');
    expect(await screen.findByText(/ainda não tem disciplinas/)).toBeInTheDocument();
  });

  it('perfil sem acesso volta para a própria página', () => {
    mockApi({ 'GET /api/me/disciplines': [] });
    signInAs(STUDENT);
    renderAt('/secretaria/gestao');
    expect(screen.getByRole('heading', { name: 'Olá, Lucas' })).toBeInTheDocument();
  });

  it('rota desconhecida mostra 404', () => {
    renderAt('/nao-existe');
    expect(screen.getByText('Esta página não existe.')).toBeInTheDocument();
  });
});
