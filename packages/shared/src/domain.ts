export const COURSES = {
  ADS: { label: 'Análise e Desenvolvimento de Sistemas', code: 'ADS', periods: 7 },
  Eletroeletronica: { label: 'Eletroeletrônica', code: 'ELE', periods: 4 },
  MeioAmbiente: { label: 'Meio Ambiente', code: 'MAM', periods: 4 },
} as const;

export type CourseType = keyof typeof COURSES;
export const COURSE_TYPES = Object.keys(COURSES) as [CourseType, ...CourseType[]];

export const ISSUE_CATEGORIES = {
  nota_prova: {
    label: 'Dúvidas de Notas / Provas',
    suggestedTopics: [
      'Revisão de nota de prova',
      'Falta de lançamento no sistema',
      'Dúvida na correção da questão',
    ],
  },
  falta_frequencia: {
    label: 'Frequência e Faltas',
    suggestedTopics: [
      'Justificativa de falta',
      'Contestação de falta lançada indevidamente',
      'Atestado médico',
    ],
  },
  conteudo_aula: {
    label: 'Dúvidas de Conteúdo / Aula',
    suggestedTopics: ['Dúvida em exercício prático', 'Material complementar da aula'],
  },
  orientacao: {
    label: 'Orientação / Outros',
    suggestedTopics: ['Projeto integrador', 'Assunto geral'],
  },
} as const;

export type IssueCategory = keyof typeof ISSUE_CATEGORIES;
export const ISSUE_CATEGORY_TYPES = Object.keys(ISSUE_CATEGORIES) as [
  IssueCategory,
  ...IssueCategory[],
];

export const USER_ROLES = ['student', 'teacher', 'secretary'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const CONVERSATION_STATUSES = ['open', 'answered', 'closed'] as const;
export type ConversationStatus = (typeof CONVERSATION_STATUSES)[number];

/** Turma no formato "ADS-N3": código do curso, turno noturno e período. */
export function classGroupCode(course: CourseType, period: number): string {
  return `${COURSES[course].code}-N${period}`;
}

/** Rótulo e rota inicial de cada perfil. */
export const ROLE_INFO: Record<UserRole, { label: string; home: string }> = {
  student: { label: 'Aluno', home: '/aluno' },
  teacher: { label: 'Professor', home: '/professor' },
  secretary: { label: 'Secretaria', home: '/secretaria' },
};
