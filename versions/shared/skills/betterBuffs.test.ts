import { afterEach, describe, expect, it } from 'vitest';
import { FIDELITY_CLASSIC, FIDELITY_DEFAULT, setFidelityChoice } from '@/controllers/fidelity';
import { BUFF_VISUALS, buffLook } from '@/controllers/skills/visuals';
import '@versions/shared/skills';

const parts = (id: number) => buffLook(id)?.({} as never, {} as never) ?? {};

describe('the better buff looks', () => {
  afterEach(() => setFidelityChoice(FIDELITY_DEFAULT, {}));

  it('give each buff of the elf, knight, wizard and fighter a ring of its own', () => {
    setFidelityChoice(FIDELITY_DEFAULT, { betterBuffs: true });
    const rings = [1, 2, 4, 5, 8, 129, 130, 131].map(id => parts(id).seal);
    expect(rings.every(Boolean)).toBe(true);
    expect(new Set(rings.map(r => `${r!.colour}`)).size).toBe(rings.length);
  });

  it('leave Classic the original looks', () => {
    setFidelityChoice(FIDELITY_CLASSIC, {});
    expect(buffLook(8)).toBe(BUFF_VISUALS[8]);
    expect(parts(8).seal).toBeUndefined();
  });
});
