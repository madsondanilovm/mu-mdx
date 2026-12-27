import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { markReady } from './announce';
import type { Stack } from './docker';

/** Apply the versioned MDx rules after OpenMU has initialized its database. */
export async function applyMdxRules(stack: Stack): Promise<void> {
  for (const file of ['mdx_travel_prices.sql', 'mdx_drop_balance.sql', 'mdx_reset.sql', 'mdx_gm_sets.sql', 'mdx_pvp.sql', 'mdx_speed.sql', 'mdx_vaults.sql', 'mdx_gm_skins.sql', 'mdx_support.sql', 'mdx_arena.sql', 'mdx_potions.sql', 'mdx_shield.sql', 'mdx_no_wear.sql', 'mdx_hunt_spots.sql']) {
    const sql = readFileSync(join(stack.paths.repo, 'openmu', 'sql', file), 'utf8');
    const result = await stack.exec('database', ['psql', '-U', 'postgres', '-d', 'openmu', '-v', 'ON_ERROR_STOP=1'], sql);
    if (result.code !== 0) throw new Error(`${file}: ${result.err || result.out}`);
  }
  await stack.restartGame();
  await markReady(stack);
}
