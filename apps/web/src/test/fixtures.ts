import type { ConversationDetail, ConversationSummary, MyScore } from '@staimme/shared';
import { monthKey } from '@staimme/shared';

export const DISCIPLINES = [
  {
    id: 'd1',
    name: 'Banco de Dados',
    course: 'CienciaComputacao',
    period: 3,
    classGroup: 'CC-3',
    teacher: { id: 'u-prof', name: 'Profa. Ana Lima' },
  },
];

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

export const SUMMARY: ConversationSummary = {
  id: 'c1',
  discipline: { id: 'd1', name: 'Banco de Dados' },
  course: 'CienciaComputacao',
  period: 3,
  classGroup: 'CC-3',
  category: 'nota_prova',
  suggestedTopic: 'Revisão da nota da prova',
  status: 'open',
  student: { id: 'u-aluno', name: 'Lucas Ferreira' },
  teacher: { id: 'u-prof', name: 'Profa. Ana Lima' },
  createdAt: hoursAgo(50),
  firstResponseAt: null,
  closedAt: null,
  lastMessage: null,
  aiScore: null,
  rating: null,
};

export const DETAIL: ConversationDetail = {
  ...SUMMARY,
  messages: [
    {
      id: 'm1',
      senderId: 'u-aluno',
      content: 'Professora, pode revisar a questão 3?',
      createdAt: hoursAgo(50),
    },
  ],
  evaluation: null,
  feedback: null,
};

export const MY_SCORE: MyScore = {
  month: monthKey(),
  ai: 90,
  punctuality: 95,
  feedback: 80,
  score: 885,
  conversations: 2,
  evaluated: 2,
  rated: 1,
  tier: 'Muito bom',
  amountCents: 30_000,
  proposalStatus: null,
  items: [],
};

export const scoreRoute = `GET /api/me/score?month=${monthKey()}`;
