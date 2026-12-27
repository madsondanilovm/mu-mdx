import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { parseTerrainAttribute } from '@/controllers/terrain/parseTerrainAttribute';
import { TW_NOGROUND, TW_NOMOVE, TW_SAFEZONE } from '@/controllers/terrain/consts';
import { monsters } from '../monsters/all';
import { MDX_HUNT_SPOTS } from './mdxHuntSpots';

const KALIMA = [24, 25, 26, 27, 28, 29, 36];

it('stands on free ground of the client too, with monsters it can draw', async () => {
  const wrong: string[] = [];
  for (const map of new Set(MDX_HUNT_SPOTS.map(s => s.map))) {
    const world = KALIMA.includes(map) ? 25 : map + 1;
    const file = await parseTerrainAttribute(new Uint8Array(readFileSync(`public/game-assets/World${world}/EncTerrain${world}.att`)), map);
    const walls = (file as { terrainWall?: Uint16Array }).terrainWall ?? (file as unknown as Uint16Array);
    for (const { x, y, monster } of MDX_HUNT_SPOTS.filter(s => s.map === map)) {
      let free = 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (!(walls[(y + dy) * 256 + x + dx] & (TW_NOMOVE | TW_NOGROUND | TW_SAFEZONE))) free++;
      if (free < 12 || !monsters.def(monster)) wrong.push(`${map}: ${monster} at ${x},${y}, ${free} free`);
    }
  }
  expect(wrong).toEqual([]);
});

it('is the same on the server', () => {
  const sql = readFileSync('openmu/sql/mdx_hunt_spots.sql', 'utf8');
  for (const { map, monster, x, y } of MDX_HUNT_SPOTS) expect(sql).toContain(`(${map}, ${monster}, ${x}, ${y})`);
});
