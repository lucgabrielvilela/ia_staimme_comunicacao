import type { ConversationStatus, CourseType, IssueCategory, UserRole } from './domain.js';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  institution: 'IFPE_Garanhuns';
  course?: CourseType;
  period?: number;
}

export interface Discipline {
  id: string;
  name: string;
  course: CourseType;
  period: number;
  classGroup: string;
  teacherId: string;
}

export interface Conversation {
  id: string;
  studentId: string;
  teacherId: string;
  disciplineId: string;
  course: CourseType;
  period: number;
  classGroup: string;
  category: IssueCategory;
  suggestedTopic: string;
  status: ConversationStatus;
  createdAt: string;
  firstResponseAt?: string;
  closedAt?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
}

export interface EvaluationResult {
  id: string;
  conversationId: string;
  aiScore: number;
  rationale: string;
  studentResolved: boolean;
  calculatedAt: string;
}
