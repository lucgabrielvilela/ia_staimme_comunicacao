import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { json, mockApi, renderWithProviders } from '../../test/render';
import { SecretaryPage } from './SecretaryPage';

const teachers = [
  { id: 't1', name: 'Profa. Ana Lima', email: 'ana@x.br', active: true, disciplineCount: 2 },
  { id: 't2', name: 'Prof. Bruno Reis', email: 'bruno@x.br', active: false, disciplineCount: 0 },
];

describe('SecretaryPage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('lista professores com o status do primeiro acesso', async () => {
    mockApi({ 'GET /api/secretaria/teachers': teachers });
    renderWithProviders(<SecretaryPage />);
    const ana = (await screen.findByText('Profa. Ana Lima')).closest('li')!;
    expect(within(ana).getByText('Ativo')).toBeInTheDocument();
    const bruno = screen.getByText('Prof. Bruno Reis').closest('li')!;
    expect(within(bruno).getByText('Aguardando primeiro acesso')).toBeInTheDocument();
    expect(within(bruno).getByRole('button', { name: /Novo código/ })).toBeInTheDocument();
  });

  it('cadastra professor e mostra o código de primeiro acesso', async () => {
    mockApi({
      'GET /api/secretaria/teachers': teachers,
      'POST /api/secretaria/teachers': () =>
        json(
          {
            teacher: { ...teachers[1], id: 't3', name: 'Prof. Caio' },
            code: 'ABCD2345',
            expiresAt: '2026-12-11T00:00:00.000Z',
          },
          201,
        ),
    });
    renderWithProviders(<SecretaryPage />);
    await userEvent.type(screen.getByLabelText('Nome completo'), 'Prof. Caio');
    await userEvent.type(screen.getByLabelText('E-mail institucional'), 'caio@x.br');
    await userEvent.click(screen.getByRole('button', { name: /Cadastrar/ }));

    expect(await screen.findByText('ABCD2345')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Prof. Caio');
  });

  it('mostra as disciplinas agrupadas por turma', async () => {
    mockApi({
      'GET /api/secretaria/teachers': teachers,
      'GET /api/secretaria/disciplines': [
        {
          id: 'd1',
          name: 'Banco de Dados',
          course: 'CienciaComputacao',
          period: 3,
          classGroup: 'CC-3',
          teacher: { id: 't1', name: 'Profa. Ana Lima' },
        },
      ],
    });
    renderWithProviders(<SecretaryPage />);
    await userEvent.click(screen.getByRole('tab', { name: /Disciplinas/ }));
    expect(await screen.findByText('CC-3')).toBeInTheDocument();
    expect(screen.getByLabelText('Professor de Banco de Dados')).toHaveValue('t1');
  });
});
