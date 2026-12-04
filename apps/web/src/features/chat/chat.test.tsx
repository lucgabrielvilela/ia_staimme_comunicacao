import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../../App';
import { DETAIL, DISCIPLINES } from '../../test/fixtures';
import { mockApi, renderWithProviders } from '../../test/render';
import { signInAs, STUDENT, TEACHER } from '../../test/session';

describe('chat', () => {
  afterEach(() => {
    signInAs(null);
    vi.unstubAllGlobals();
  });

  it('o aluno abre um chamado e vai para a conversa', async () => {
    const fetch = mockApi({
      'GET /api/me/disciplines': DISCIPLINES,
      'POST /api/conversations': DETAIL,
      'GET /api/conversations/c1': DETAIL,
    });
    signInAs(STUDENT);
    renderWithProviders(<AppRoutes />, { path: '/aluno/novo' });
    const user = userEvent.setup();

    await user.click(await screen.findByRole('radio', { name: /Banco de Dados/ }));
    await user.type(screen.getByLabelText('Mensagem'), 'Pode revisar a questão 3?');
    await user.click(screen.getByRole('button', { name: 'Enviar chamado' }));

    expect(await screen.findByText('Professora, pode revisar a questão 3?')).toBeInTheDocument();
    const body = JSON.parse(
      fetch.mock.calls.find(([, i]) => i?.method === 'POST')![1]!.body as string,
    );
    expect(body).toMatchObject({ disciplineId: 'd1', category: 'nota_prova' });
  });

  it('o professor só encerra depois de responder', async () => {
    mockApi({ 'GET /api/conversations/c1': DETAIL });
    signInAs(TEACHER);
    renderWithProviders(<AppRoutes />, { path: '/chamados/c1' });
    expect(await screen.findByRole('button', { name: 'Encerrar atendimento' })).toBeDisabled();
  });

  it('o professor vê a avaliação da IA após o encerramento', async () => {
    mockApi({
      'GET /api/conversations/c1': {
        ...DETAIL,
        status: 'closed',
        evaluation: {
          status: 'done',
          aiScore: 86.5,
          rationale: 'Resposta clara e cordial.',
          criteria: { relevance: 90, clarity: 85, helpfulness: 85, cordiality: 86 },
          provider: 'mock',
        },
      },
    });
    signInAs(TEACHER);
    renderWithProviders(<AppRoutes />, { path: '/chamados/c1' });
    expect(await screen.findByText('86.5')).toBeInTheDocument();
    expect(screen.getByText('Resposta clara e cordial.')).toBeInTheDocument();
  });

  it('o professor pede uma nova tentativa quando a avaliação falha', async () => {
    const failed = {
      status: 'failed' as const,
      aiScore: null,
      rationale: null,
      criteria: null,
      provider: null,
    };
    const fetch = mockApi({
      'GET /api/conversations/c1': { ...DETAIL, status: 'closed', evaluation: failed },
      'POST /api/conversations/c1/evaluation/retry': {
        ...DETAIL,
        status: 'closed',
        evaluation: { ...failed, status: 'pending' },
      },
    });
    signInAs(TEACHER);
    renderWithProviders(<AppRoutes />, { path: '/chamados/c1' });

    await userEvent.setup().click(await screen.findByRole('button', { name: 'Tentar novamente' }));

    expect(await screen.findByText('A IA está lendo o atendimento…')).toBeInTheDocument();
    expect(
      fetch.mock.calls.some(
        ([url, i]) => String(url).endsWith('/evaluation/retry') && i?.method === 'POST',
      ),
    ).toBe(true);
  });

  it('o aluno avalia o atendimento encerrado', async () => {
    const closed = { ...DETAIL, status: 'closed' as const };
    const fetch = mockApi({
      'GET /api/conversations/c1': closed,
      'POST /api/conversations/c1/feedback': { ...closed, feedback: { resolved: true, rating: 4 } },
    });
    signInAs(STUDENT);
    renderWithProviders(<AppRoutes />, { path: '/chamados/c1' });
    const user = userEvent.setup();

    await user.click(await screen.findByRole('radio', { name: '4 estrelas' }));
    await user.click(screen.getByRole('button', { name: 'Enviar avaliação' }));

    expect(await screen.findByText('Obrigado por avaliar o atendimento.')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith('/api/conversations/c1/feedback', expect.anything());
  });
});

describe('lado das mensagens', () => {
  afterEach(() => {
    signInAs(null);
    vi.unstubAllGlobals();
  });

  const withReply = {
    ...DETAIL,
    status: 'answered' as const,
    messages: [
      ...DETAIL.messages,
      { id: 'm2', senderId: 'u-prof', content: 'Vou revisar hoje.', createdAt: DETAIL.createdAt },
    ],
  };

  const sideOf = (text: string) =>
    screen.getByText(text).closest('[data-side]')!.getAttribute('data-side');

  it('para o professor, a resposta dele fica à direita', async () => {
    mockApi({ 'GET /api/conversations/c1': withReply });
    signInAs(TEACHER);
    renderWithProviders(<AppRoutes />, { path: '/chamados/c1' });
    await screen.findByText('Vou revisar hoje.');
    expect(sideOf('Vou revisar hoje.')).toBe('right');
    expect(sideOf('Professora, pode revisar a questão 3?')).toBe('left');
  });

  it('para o aluno, a resposta do professor fica à esquerda', async () => {
    mockApi({ 'GET /api/conversations/c1': withReply });
    signInAs(STUDENT);
    renderWithProviders(<AppRoutes />, { path: '/chamados/c1' });
    await screen.findByText('Vou revisar hoje.');
    expect(sideOf('Vou revisar hoje.')).toBe('left');
    expect(sideOf('Professora, pode revisar a questão 3?')).toBe('right');
  });
});
