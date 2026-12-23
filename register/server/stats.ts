// MU MDx: public, read-only numbers for the website (mumdx portal): rankings and server status.
import type { Sql } from 'postgres';

/** OpenMU's stat ids (GameLogic/Attributes/Stats.cs). */
const LEVEL_ID = '560931ad-0901-4342-b7f4-fd2e2fcc0563';
const MASTER_LEVEL_ID = '70cd8c10-391a-4c51-9aa4-a854600e3a9f';
const RESETS_ID = '89a891a7-f9f9-4ab5-af36-12056e53a5f7';

/** Accounts that never show up in a public ranking (OpenMU's AccountState: GameMaster = 2, Banned = 4). */
const HIDDEN_STATES = [2, 4];

const CACHE_MS = Number(process.env.STATS_CACHE_MS || 60_000);
const PRESENCE_URL = process.env.PRESENCE_URL || '';

type Cached = { at: number; body: unknown };
const cache = new Map<string, Cached>();
const pending = new Map<string, Promise<unknown>>();

async function cached(key: string, load: () => Promise<unknown>, ttl = CACHE_MS): Promise<unknown> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttl) return hit.body;
  const active = pending.get(key);
  if (active) return active;
  const request = load().then(body => {
    cache.set(key, { at: Date.now(), body });
    return body;
  }).finally(() => pending.delete(key));
  pending.set(key, request);
  return request;
}

export async function ranking(sql: Sql, limit = 50): Promise<unknown> {
  return cached(`ranking:${limit}`, async () => {
    const rows = await sql`
      select c."Name" as name,
             cc."Name" as class,
             coalesce(lv."Value", 1)::int as level,
             coalesce(ml."Value", 0)::int as master_level,
             coalesce(rs."Value", 0)::int as resets,
             c."PlayerKillCount" as kills,
             g."Name" as guild
      from data."Character" c
      join data."Account" a on a."Id" = c."AccountId"
      left join config."CharacterClass" cc on cc."Id" = c."CharacterClassId"
      left join data."StatAttribute" lv on lv."CharacterId" = c."Id" and lv."DefinitionId" = ${LEVEL_ID}
      left join data."StatAttribute" ml on ml."CharacterId" = c."Id" and ml."DefinitionId" = ${MASTER_LEVEL_ID}
      left join data."StatAttribute" rs on rs."CharacterId" = c."Id" and rs."DefinitionId" = ${RESETS_ID}
      left join guild."GuildMember" gm on gm."Id" = c."Id"
      left join guild."Guild" g on g."Id" = gm."GuildId"
      where a."State" <> all(${HIDDEN_STATES}) and not a."IsBot"
      order by resets desc, level desc, master_level desc, c."Experience" desc
      limit ${limit}`;
    return { updatedAt: Date.now(), players: rows };
  });
}

export async function guilds(sql: Sql, limit = 20): Promise<unknown> {
  return cached(`guilds:${limit}`, async () => {
    const rows = await sql`
      select g."Name" as name, g."Score" as score, count(gm."Id")::int as members
      from guild."Guild" g
      left join guild."GuildMember" gm on gm."GuildId" = g."Id"
      group by g."Id", g."Name", g."Score"
      order by g."Score" desc, members desc
      limit ${limit}`;
    return { updatedAt: Date.now(), guilds: rows };
  });
}

async function onlineCount(): Promise<number | null> {
  if (!PRESENCE_URL) return null;
  try {
    const res = await fetch(`${PRESENCE_URL}/presence`, { signal: AbortSignal.timeout(2000) });
    if (!res.ok) return null;
    const body = (await res.json()) as { online?: unknown[] };
    return Array.isArray(body.online) ? body.online.length : null;
  } catch {
    return null;
  }
}

export async function status(sql: Sql): Promise<unknown> {
  const counts = await cached('counts', async () => {
    const [row] = await sql`
      select (select count(*) from data."Account" where not "IsBot")::int as accounts,
             (select count(*) from data."Character" c join data."Account" a on a."Id" = c."AccountId" where not a."IsBot")::int as characters,
             (select count(*) from guild."Guild")::int as guilds`;
    return row;
  });
  const online = await cached('presence', onlineCount, 5_000) as number | null;
  return { updatedAt: Date.now(), online: online ?? 0, serverUp: online !== null, ...(counts as object) };
}
