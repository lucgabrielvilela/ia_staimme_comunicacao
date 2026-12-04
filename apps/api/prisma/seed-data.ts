import type { CourseType } from '@staimme/shared';

/** Dados fictícios para demonstração. */
export const TEACHERS = [
  { key: 'ana', name: 'Profa. Ana Beatriz Lima' },
  { key: 'carlos', name: 'Prof. Carlos Eduardo Souza' },
  { key: 'fernanda', name: 'Profa. Fernanda Rocha' },
  { key: 'joao', name: 'Prof. João Pedro Almeida' },
  { key: 'marcos', name: 'Prof. Marcos Vinícius Torres' },
  { key: 'patricia', name: 'Profa. Patrícia Mendes' },
  { key: 'ricardo', name: 'Prof. Ricardo Nunes' },
  { key: 'luciana', name: 'Profa. Luciana Barros' },
] as const;

export type TeacherKey = (typeof TEACHERS)[number]['key'];

export const DISCIPLINES: {
  course: CourseType;
  period: number;
  name: string;
  teacher: TeacherKey;
}[] = [
  { course: 'ADS', period: 1, name: 'Algoritmos e Lógica de Programação', teacher: 'ana' },
  { course: 'ADS', period: 1, name: 'Fundamentos de Sistemas de Informação', teacher: 'carlos' },
  { course: 'ADS', period: 2, name: 'Programação Orientada a Objetos', teacher: 'ana' },
  { course: 'ADS', period: 2, name: 'Estrutura de Dados', teacher: 'carlos' },
  { course: 'ADS', period: 3, name: 'Banco de Dados', teacher: 'fernanda' },
  { course: 'ADS', period: 3, name: 'Engenharia de Software', teacher: 'joao' },
  { course: 'ADS', period: 4, name: 'Desenvolvimento Web', teacher: 'fernanda' },
  { course: 'ADS', period: 4, name: 'Redes de Computadores', teacher: 'joao' },
  { course: 'ADS', period: 5, name: 'Desenvolvimento Mobile', teacher: 'ana' },
  { course: 'ADS', period: 5, name: 'Análise e Projeto de Sistemas', teacher: 'joao' },
  { course: 'ADS', period: 6, name: 'Segurança da Informação', teacher: 'carlos' },
  { course: 'ADS', period: 6, name: 'Projeto Integrador', teacher: 'fernanda' },
  { course: 'ADS', period: 7, name: 'Gestão de Projetos', teacher: 'joao' },
  { course: 'ADS', period: 7, name: 'Trabalho de Conclusão de Curso', teacher: 'fernanda' },
  { course: 'Eletroeletronica', period: 1, name: 'Eletricidade Básica', teacher: 'marcos' },
  { course: 'Eletroeletronica', period: 2, name: 'Circuitos Elétricos', teacher: 'marcos' },
  { course: 'Eletroeletronica', period: 2, name: 'Eletrônica Analógica', teacher: 'patricia' },
  { course: 'Eletroeletronica', period: 3, name: 'Eletrônica Digital', teacher: 'patricia' },
  { course: 'Eletroeletronica', period: 4, name: 'Instalações Elétricas', teacher: 'marcos' },
  {
    course: 'MeioAmbiente',
    period: 1,
    name: 'Introdução às Ciências Ambientais',
    teacher: 'ricardo',
  },
  { course: 'MeioAmbiente', period: 2, name: 'Ecologia', teacher: 'luciana' },
  { course: 'MeioAmbiente', period: 3, name: 'Gestão de Resíduos Sólidos', teacher: 'ricardo' },
  { course: 'MeioAmbiente', period: 4, name: 'Licenciamento Ambiental', teacher: 'luciana' },
];

export const STUDENTS: { name: string; course: CourseType; period: number }[] = [
  { name: 'Mariana Costa', course: 'ADS', period: 1 },
  { name: 'Pedro Henrique Lima', course: 'ADS', period: 2 },
  { name: 'Lucas Ferreira', course: 'ADS', period: 3 },
  { name: 'Amanda Silva', course: 'ADS', period: 4 },
  { name: 'Gabriel Santos', course: 'ADS', period: 5 },
  { name: 'Larissa Moura', course: 'ADS', period: 6 },
  { name: 'Thiago Barbosa', course: 'ADS', period: 7 },
  { name: 'Igor Nascimento', course: 'Eletroeletronica', period: 1 },
  { name: 'Juliana Araújo', course: 'Eletroeletronica', period: 2 },
  { name: 'Rafael Oliveira', course: 'Eletroeletronica', period: 3 },
  { name: 'Camila Rocha', course: 'Eletroeletronica', period: 4 },
  { name: 'Vinícius Alves', course: 'MeioAmbiente', period: 1 },
  { name: 'Beatriz Cavalcanti', course: 'MeioAmbiente', period: 2 },
  { name: 'Letícia Gomes', course: 'MeioAmbiente', period: 3 },
  { name: 'Diego Freitas', course: 'MeioAmbiente', period: 4 },
];

export const SECRETARY_USERS = [{ name: 'Renata Gomes (Secretaria)' }];
