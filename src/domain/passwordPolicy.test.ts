import { passwordProblem } from './passwordPolicy';

describe('passwordProblem', () => {
  it.each([
    ['Abcdef12!', 'A senha precisa de pelo menos 10 caracteres'],
    ['Abcdefghi!', 'A senha precisa de pelo menos um número'],
    ['ABCDEFG12!', 'A senha precisa de pelo menos uma letra minúscula'],
    ['abcdefg12!', 'A senha precisa de pelo menos uma letra maiúscula'],
    ['Abcdefgh12', 'A senha precisa de pelo menos um caractere especial'],
  ])('%s: %s', (value, error) => expect(passwordProblem(value)).toBe(error));

  it('accepts a password that meets every rule', () => expect(passwordProblem('Abcdefg12!')).toBeNull());
});
