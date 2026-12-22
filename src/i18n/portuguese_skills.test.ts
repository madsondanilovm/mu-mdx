import { describe, expect, it } from 'vitest';
import { portugueseMasterInfo, portugueseMasterLine, portugueseSkillName } from './portuguese_skills';

describe('the Portuguese skill rules', () => {
  it('names a skill, its ranks and its numbered steps, cut short or not', () => {
    expect(portugueseSkillName('Twisting Slash Mastery')).toBe('Domínio: Golpe Giratório');
    expect(portugueseSkillName('Strike of Destruction Proficienc')).toBe('Perícia: Golpe da Destruição');
    expect(portugueseSkillName('Summoned Monster Strengthener (1')).toBe('Reforço: Monstro Invocado (1)');
    expect(portugueseSkillName('Durability Reduction (2)')).toBe('Menos Desgaste (2)');
  });

  it('leaves a name it does not know, and a line already in Portuguese, as they are', () => {
    expect(portugueseSkillName('Corte')).toBe('Corte');
    expect(portugueseMasterLine('Pontos necessários: %d')).toBe('Pontos necessários: %d');
  });

  it('keeps the number formats of a line', () => {
    expect(portugueseMasterLine('Max HP increases by %0.2f.')).toBe('A vida máxima aumenta em %0.2f.');
    expect(portugueseMasterLine('Flame skill damage increases by %0.2f.')).toBe('O dano de Chama aumenta em %0.2f.');
  });

  it('joins the requirement the pack splits over two fields', () => {
    const info = ['', '', '', '', '', "Requires Rank 5 'Defense Success Rate Increase' of Lv. 10 or hig", 'her'];
    expect(portugueseMasterInfo(info).slice(5)).toEqual(["Exige 'Mais Taxa de Defesa', do grau 5, no nível 10", '']);
  });
});
