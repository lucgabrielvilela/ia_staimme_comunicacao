import { z } from 'zod';
import {
  ISSUE_CATEGORY_TYPES,
  type ConversationStatus,
  type CourseType,
  type IssueCategory,
} from './domain.js';

export const createConversationSchema = z.object({
  disciplineId: z.string().min(1, 'Escolha a disciplina'),
  category: z.enum(ISSUE_CATEGORY_TYPES),
  suggestedTopic: z.string().trim().min(3, 'Escolha ou escreva o assunto').max(120),
  message: z.string().trim().min(5, 'Descreva sua dúvida').max(2000),
});

export const sendMessageSchema = z.object({
  content: z.string().trim().min(1, 'Escreva uma mensagem').max(2000),
});

export const feedbackSchema = z.object({
  resolved: z.boolean(),
  rating: z.number().int().min(1).max(5),
});

export type CreateConversationRequest = z.infer<typeof createConversationSchema>;
export type FeedbackRequest = z.infer<typeof feedbackSchema>;

export interface ConversationSummary {
  id: string;
  discipline: { id: string; name: string };
  course: CourseType;
  period: number;
  classGroup: string;
  category: IssueCategory;
  suggestedTopic: string;
  status: ConversationStatus;
  student: { id: string; name: string };
  teacher: { id: string; name: string };
  createdAt: string;
  firstResponseAt: string | null;
  closedAt: string | null;
  lastMessage: { content: string; createdAt: string } | null;
  aiScore: number | null;
  rating: number | null;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  content: string;
  createdAt: string;
}

export interface EvaluationDetail {
  status: 'pending' | 'done' | 'failed';
  aiScore: number | null;
  rationale: string | null;
  criteria: { relevance: number; clarity: number; helpfulness: number; cordiality: number } | null;
  /** `conduct`: zerada pela regra de conduta, sem chamar a IA. */
  provider: 'gemini' | 'mock' | 'conduct' | null;
}

export interface ConversationDetail extends ConversationSummary {
  messages: ChatMessage[];
  evaluation: EvaluationDetail | null;
  feedback: { resolved: boolean; rating: number } | null;
}

export type SlaStatus = 'ok' | 'warning' | 'overdue';

const HOUR = 60 * 60 * 1000;

/** Prazo de resposta: atenção após 24h sem resposta, atrasado após 48h. */
export function slaStatus(
  createdAt: string | Date,
  firstResponseAt: string | Date | null,
  now = new Date(),
): SlaStatus {
  if (firstResponseAt) return 'ok';
  const waiting = now.getTime() - new Date(createdAt).getTime();
  if (waiting > 48 * HOUR) return 'overdue';
  if (waiting > 24 * HOUR) return 'warning';
  return 'ok';
}

/** Horas entre a abertura e a primeira resposta do professor. */
export function responseHours(
  createdAt: string | Date,
  firstResponseAt: string | Date | null,
): number | null {
  if (!firstResponseAt) return null;
  return (new Date(firstResponseAt).getTime() - new Date(createdAt).getTime()) / HOUR;
}
