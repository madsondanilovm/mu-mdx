import { defineItemLook } from '@/controllers/item_fx/itemLooks';

import { LINES, numberOf, SKINS } from '../items/mdxSkins';

const PIECES = [7, 8, 9, 10, 11] as const;
const breath = (ms: number, base: number, swing: number) => base + Math.sin(ms * 0.0022) * swing;

// Ours, the game masters' second sets: each body is drawn again over itself, breathing, so the red and violet edges burn; the painted gear too.
export default defineItemLook({
  items: [...PIECES.flatMap(group => [[group, 100], [group, 101]] as const), ...LINES.filter(line => line.group !== 12).flatMap(line => SKINS.map((_, skin) => [line.group, numberOf(line, skin)] as const))],
  body: { passes: [{ mesh: -1, kind: 'add', gain: ms => breath(ms, 0.22, 0.2) }] },
});
