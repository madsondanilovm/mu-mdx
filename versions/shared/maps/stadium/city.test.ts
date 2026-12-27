import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { ENUM_WORLD } from '@/core/types';
import { parseTerrainAttribute } from '@/controllers/terrain/parseTerrainAttribute';
import { TW_NOGROUND, TW_NOMOVE, TW_SAFEZONE } from '@/controllers/terrain/consts';

vi.stubGlobal('location', { search: '', hostname: 'localhost', href: 'http://localhost/' });
const { CITY, CITY_GATES, inCity } = await import('./city');
const att = await parseTerrainAttribute(new Uint8Array(readFileSync('public/game-assets/World7/EncTerrain7.att')), ENUM_WORLD.WD_6STADIUM);
const walls = (att as { terrainWall?: Uint16Array }).terrainWall ?? (att as unknown as Uint16Array);
const plugin = readFileSync('openmu/plugins/GameLogic/MdxArena/ArenaCity.cs', 'utf8');
const numbers = (name: string) => new RegExp(`${name} = \\((\\d+), (\\d+), (\\d+), (\\d+)\\);`).exec(plugin)!.slice(1).map(Number);

describe('the Arena city', () => {
  it('lets one walk from either arrival over the sand to the other, and nowhere else', () => {
    const open = Array.from({ length: 256 * 256 }, (_, i) => (walls[i] & (TW_NOMOVE | TW_NOGROUND)) === 0);
    for (const [x, y, w, h] of CITY_GATES) for (let i = 0; i < w * h; i++) open[(y + Math.floor(i / w)) * 256 + x + (i % w)] = true;
    const [x1, y1, x2, y2] = numbers('South');
    const seen = new Set([y1 * 256 + x1]);
    for (const tile of seen) for (const step of [-257, -256, -255, -1, 1, 255, 256, 257]) if (open[tile + step]) seen.add(tile + step);
    for (const [left, top, right, bottom] of [[x1, y1, x2, y2], numbers('North')]) {
      for (let y = top; y <= bottom; y++) {
        for (let x = left; x <= right; x++) {
          expect(seen.has(y * 256 + x), `${x},${y}`).toBe(true);
          expect(walls[y * 256 + x] & TW_SAFEZONE, `${x},${y}`).toBeTruthy();
        }
      }
    }
    expect(seen.has(160 * 256 + 64)).toBe(true);
    for (const tile of seen) expect(inCity(ENUM_WORLD.WD_6STADIUM, tile % 256, Math.floor(tile / 256))).toBe(true);
  });

  it('is the same on the server', () => {
    expect(numbers('City')).toEqual(Object.values(CITY));
    const sql = readFileSync('openmu/sql/mdx_arena.sql', 'utf8');
    for (const gate of CITY_GATES) expect(sql).toContain(`(${gate.join(', ')})`);
  });
});
