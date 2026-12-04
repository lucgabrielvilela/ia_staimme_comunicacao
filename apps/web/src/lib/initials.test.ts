import { describe, expect, it } from 'vitest';
import { initials } from './initials';

describe('initials', () => {
  it('usa a primeira e a última inicial', () => {
    expect(initials('Lucas Ferreira')).toBe('LF');
  });

  it('ignora o título de professor e o sufixo entre parênteses', () => {
    expect(initials('Profa. Ana Beatriz Lima')).toBe('AL');
    expect(initials('Renata Gomes (Secretaria)')).toBe('RG');
  });

  it('funciona com um único nome', () => {
    expect(initials('Lucas')).toBe('L');
  });
});
