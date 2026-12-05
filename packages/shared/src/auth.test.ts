import { describe, expect, it } from 'vitest';
import { activateAccountSchema, registerStudentSchema } from './auth.js';
import { createDisciplineSchema } from './management.js';

const student = {
  name: 'Lucas Vilela',
  email: 'Lucas@Exemplo.com ',
  password: 'senha-forte',
  course: 'CienciaComputacao',
  period: 6,
};

describe('registerStudentSchema', () => {
  it('normaliza o e-mail', () => {
    expect(registerStudentSchema.parse(student).email).toBe('lucas@exemplo.com');
  });

  it('rejeita período acima do limite do curso', () => {
    const result = registerStudentSchema.safeParse({ ...student, period: 9 });
    expect(result.success).toBe(false);
  });

  it('rejeita senha curta', () => {
    expect(registerStudentSchema.safeParse({ ...student, password: '123' }).success).toBe(false);
  });
});

describe('activateAccountSchema', () => {
  it('aceita código em minúsculas', () => {
    const data = activateAccountSchema.parse({
      email: 'ana@x.br',
      code: 'abcd1234',
      password: 'senha-forte',
    });
    expect(data.code).toBe('ABCD1234');
  });
});

describe('createDisciplineSchema', () => {
  it('aceita disciplina válida', () => {
    expect(
      createDisciplineSchema.safeParse({
        name: 'Redes',
        course: 'CienciaComputacao',
        period: '4',
        teacherId: 't1',
      }).success,
    ).toBe(true);
  });

  it('rejeita período fora do curso', () => {
    expect(
      createDisciplineSchema.safeParse({
        name: 'Redes',
        course: 'CienciaComputacao',
        period: 9,
        teacherId: 't1',
      }).success,
    ).toBe(false);
  });
});
