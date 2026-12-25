import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { paintedPath } from '@/controllers/assets/skinPaint';
import { likeNum, lookNum, skinOf } from '@/controllers/items';
import { items } from './all';
import { FIRST_SKIN, FIRST_SKIN_WING, LINES, numberOf, SKIN_COUNT, SKINS } from './mdxSkins';

const read = (path: string) => readFileSync(path, 'utf8');

describe('the painted gear', () => {
  it('is fifty skins of every line, each a number of its own', () => {
    expect(SKIN_COUNT).toBe(50);
    expect(new Set(SKINS.map(([name]) => name)).size).toBe(50);
    const numbers = LINES.flatMap(line => SKINS.map((_, skin) => `${line.group}/${numberOf(line, skin)}`));
    expect(new Set(numbers).size).toBe(LINES.length * SKIN_COUNT);
    for (const line of LINES) for (const skin of [0, 49]) expect(items.get(line.group, numberOf(line, skin))).not.toBeNull();
  });

  it('wears a model there is, and asks for its paint', () => {
    for (const line of LINES) {
      for (let skin = 0; skin < SKIN_COUNT; skin++) {
        const num = numberOf(line, skin);
        const { szModelFolder, szModelName } = items.get(line.group, num)!;
        const { file, skin: painted } = paintedPath(szModelFolder + szModelName);
        expect(painted).toBe(skin);
        expect(existsSync(`public/game-assets/${file}`), file).toBe(true);
        expect([skinOf(line.group, num), likeNum(line.group, num)]).toEqual([skin, line.like]);
        expect(line.looks).toContain(lookNum(line.group, num));
      }
    }
    expect([lookNum(0, 5), likeNum(12, 36), skinOf(0, 5)]).toEqual([5, 36, null]);
  });

  it('is the same list on the server', () => {
    const sql = read('openmu/sql/mdx_gm_skins.sql');
    const names = [.../unnest\(ARRAY\[([\s\S]*?)\]\) WITH/.exec(sql)![1].matchAll(/'([^']+)'/g)].map(m => m[1]);
    expect(names).toEqual(SKINS.map(([name]) => name));
    const lines = [...sql.matchAll(/^ {2}\((\d+), (\d+), (\d+), '([^']+)', '([^']+)', ARRAY\[([\d, ]+)\]\)/gm)];
    expect(lines.map(([, group, first, like, word, ending, looks]) => [+group, +first, +like, word + ending, looks.split(', ').map(Number)]))
      .toEqual(LINES.map(line => [line.group, numberOf(line, 0), line.like, `${line.word}${line.wizard ? ' do Mago' : ''} MDx`, line.looks]));
    const plugin = read('openmu/plugins/GameLogic/MdxVault/GmSkins.cs');
    expect(plugin).toContain(`Count = ${SKIN_COUNT};`);
    expect(plugin).toContain(`FirstNumber = ${FIRST_SKIN};`);
    expect(plugin).toContain(`FirstWing = ${FIRST_SKIN_WING};`);
  });
});
