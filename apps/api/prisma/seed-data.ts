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
  { course: 'CienciaComputacao', period: 1, name: 'Algoritmos e Programação', teacher: 'ana' },
  { course: 'CienciaComputacao', period: 1, name: 'Cálculo I', teacher: 'carlos' },
  { course: 'CienciaComputacao', period: 2, name: 'Estruturas de Dados', teacher: 'ana' },
  { course: 'CienciaComputacao', period: 2, name: 'Matemática Discreta', teacher: 'carlos' },
  { course: 'CienciaComputacao', period: 3, name: 'Banco de Dados', teacher: 'fernanda' },
  { course: 'CienciaComputacao', period: 3, name: 'Arquitetura de Computadores', teacher: 'joao' },
  { course: 'CienciaComputacao', period: 4, name: 'Engenharia de Software', teacher: 'joao' },
  {
    course: 'CienciaComputacao',
    period: 4,
    name: 'Programação Orientada a Objetos',
    teacher: 'fernanda',
  },
  { course: 'CienciaComputacao', period: 5, name: 'Sistemas Operacionais', teacher: 'carlos' },
  { course: 'CienciaComputacao', period: 5, name: 'Redes de Computadores', teacher: 'joao' },
  { course: 'CienciaComputacao', period: 6, name: 'Inteligência Artificial', teacher: 'ana' },
  { course: 'CienciaComputacao', period: 6, name: 'Compiladores', teacher: 'carlos' },
  { course: 'CienciaComputacao', period: 7, name: 'Computação Gráfica', teacher: 'fernanda' },
  { course: 'CienciaComputacao', period: 7, name: 'Segurança da Informação', teacher: 'ana' },
  {
    course: 'CienciaComputacao',
    period: 8,
    name: 'Trabalho de Conclusão de Curso',
    teacher: 'fernanda',
  },
  { course: 'CienciaComputacao', period: 8, name: 'Computação e Sociedade', teacher: 'joao' },
  { course: 'Psicologia', period: 1, name: 'Introdução à Psicologia', teacher: 'patricia' },
  { course: 'Psicologia', period: 3, name: 'Psicologia do Desenvolvimento', teacher: 'marcos' },
  { course: 'Psicologia', period: 5, name: 'Psicopatologia', teacher: 'patricia' },
  { course: 'Psicologia', period: 7, name: 'Avaliação Psicológica', teacher: 'marcos' },
  { course: 'Psicologia', period: 9, name: 'Estágio em Psicologia Clínica', teacher: 'patricia' },
  { course: 'Direito', period: 1, name: 'Introdução ao Estudo do Direito', teacher: 'ricardo' },
  { course: 'Direito', period: 3, name: 'Direito Constitucional', teacher: 'luciana' },
  { course: 'Direito', period: 5, name: 'Direito Penal', teacher: 'ricardo' },
  { course: 'Direito', period: 7, name: 'Direito do Trabalho', teacher: 'luciana' },
  { course: 'Direito', period: 9, name: 'Prática Jurídica', teacher: 'ricardo' },
];

export const STUDENTS: { name: string; course: CourseType; period: number }[] = [
  { name: 'Mariana Costa', course: 'CienciaComputacao', period: 1 },
  { name: 'Pedro Henrique Lima', course: 'CienciaComputacao', period: 2 },
  { name: 'Lucas Ferreira', course: 'CienciaComputacao', period: 3 },
  { name: 'Amanda Silva', course: 'CienciaComputacao', period: 4 },
  { name: 'Gabriel Santos', course: 'CienciaComputacao', period: 5 },
  { name: 'Larissa Moura', course: 'CienciaComputacao', period: 6 },
  { name: 'Thiago Barbosa', course: 'CienciaComputacao', period: 7 },
  { name: 'Igor Nascimento', course: 'CienciaComputacao', period: 8 },
  { name: 'Juliana Araújo', course: 'Psicologia', period: 1 },
  { name: 'Rafael Oliveira', course: 'Psicologia', period: 3 },
  { name: 'Camila Rocha', course: 'Psicologia', period: 5 },
  { name: 'Sofia Martins', course: 'Psicologia', period: 7 },
  { name: 'Bruno Carvalho', course: 'Psicologia', period: 9 },
  { name: 'Vinícius Alves', course: 'Direito', period: 1 },
  { name: 'Beatriz Cavalcanti', course: 'Direito', period: 3 },
  { name: 'Letícia Gomes', course: 'Direito', period: 5 },
  { name: 'Diego Freitas', course: 'Direito', period: 7 },
  { name: 'Natália Ribeiro', course: 'Direito', period: 9 },
];

export const SECRETARY_USERS = [{ name: 'Renata Gomes (Secretaria)' }];
