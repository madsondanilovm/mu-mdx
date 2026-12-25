import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ENUM_WORLD } from '@/core/types';
import { parseTerrainAttribute } from '@/controllers/terrain/parseTerrainAttribute';
import { TW_NOGROUND, TW_NOMOVE } from '@/controllers/terrain/consts';
import { monsters } from '../../monsters/all';
import { ARENA_DOORS, ARENA_SPOTS, ARENA_START } from './arena';

const att = await parseTerrainAttribute(new Uint8Array(readFileSync('public/game-assets/World7/EncTerrain7.att')), ENUM_WORLD.WD_6STADIUM);
const walls = (att as { terrainWall?: Uint16Array }).terrainWall ?? (att as unknown as Uint16Array);

/** Every tile one can walk to from the way in. */
function reached(): Set<number> {
  const open = Array.from({ length: 256 * 256 }, (_, i) => (walls[i] & (TW_NOMOVE | TW_NOGROUND)) === 0);
  for (const [x, y, w, h] of ARENA_DOORS) for (let i = 0; i < w * h; i++) open[(y + Math.floor(i / w)) * 256 + x + (i % w)] = true;
  const start = (ARENA_START.y + 3) * 256 + ARENA_START.x + 3;
  const seen = new Set([start]);
  for (const tile of seen) {
    for (const step of [-257, -256, -255, -1, 1, 255, 256, 257]) if (open[tile + step]) seen.add(tile + step);
  }
  return seen;
}

describe('the Arena', () => {
  it('lets one walk from the way in to every hunting group', () => {
    const tiles = reached();
    for (let y = ARENA_START.y; y < ARENA_START.y + ARENA_START.height; y++) {
      for (let x = ARENA_START.x; x < ARENA_START.x + ARENA_START.width; x++) expect(tiles.has(y * 256 + x), `start ${x},${y}`).toBe(true);
    }
    for (const { x, y, monster } of ARENA_SPOTS) {
      let free = 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (tiles.has((y + dy) * 256 + x + dx)) free++;
      expect(free, `${monster} at ${x},${y}`).toBe(25);
    }
  });

  it('is the same on the server', () => {
    const sql = readFileSync('openmu/sql/mdx_arena.sql', 'utf8');
    for (const door of ARENA_DOORS) expect(sql).toContain(`(${door.join(', ')}, 0)`);
    expect(sql).toContain(`(${Object.values(ARENA_START).join(', ')}, 1)`);
    for (const { monster, x, y } of ARENA_SPOTS) expect(sql).toContain(`(${monster}, ${x}, ${y})`);
  });

  it('has monsters the client can draw', () => {
    for (const { monster } of ARENA_SPOTS) expect(monsters.def(monster), `${monster}`).toBeDefined();
  });
});
