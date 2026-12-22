import { defineImprovement } from '@/controllers/fidelity';

/**
 * Buffs as turning rings of runes, one colour each. Classic: the original's ribbons and glows. The looks
 * are in `versions/shared/skills/betterBuffs.ts`, chosen by `controllers/skills/visuals.ts`.
 */
export default defineImprovement({
  id: 'betterBuffs',
  preset: 'enhanced',
  labelKey: 'fidelity.betterBuffs',
  hintKey: 'fidelity.betterBuffs.hint',
});
