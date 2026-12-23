import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { dirname, join } from 'node:path';
import postgres from 'postgres';
import { newsMessage, unannounced, type News } from './news';
import { EVENTS, nextOpenings, openedBetween, readTimetable, type Timetable } from './schedule';
import { ServerWatch } from './watch';
import { dress, edit, isWebhook, post, remove, type Message } from './webhook';

/**
 * Tells the Discord server what happens in the game: events as they open, updates, the game going down and
 * coming back, and one status message that is rewritten. Each channel has its own webhook; a missing one is
 * skipped. It only reads: OpenMU's configuration and the proxy's presence. See ../readme.md.
 */
const env = process.env;
const EVENTS_HOOK = env.DISCORD_EVENTS_WEBHOOK ?? '';
const NEWS_HOOK = env.DISCORD_NEWS_WEBHOOK ?? '';
const STATE = env.DISCORD_STATE || '/data/discord/state.json';
const PLAY_URL = env.PLAY_URL || 'https://play.mumdx.com';
const PRESENCE_URL = env.PRESENCE_URL || 'http://openmu-startup:3001';
const GAME_HOST = env.GAME_HOST || 'openmu-startup';
const GAME_PORTS = (env.GAME_PORTS || '45901,55901').split(',').map(Number);

const TICK_MS = 15_000;
/** Ticks between two rewrites of the status, and between two reads of the timetables. */
const STATUS_EVERY = 8;
const TABLES_EVERY = 40;

type State = { news: string | null; status: string | null; picture: string | null };

function readState(): State {
  try {
    return { news: null, status: null, picture: null, ...(JSON.parse(readFileSync(STATE, 'utf8')) as Partial<State>) };
  } catch {
    return { news: null, status: null, picture: null };
  }
}

function saveState(state: State): void {
  mkdirSync(dirname(STATE), { recursive: true });
  writeFileSync(STATE, JSON.stringify(state));
}

const answers = (port: number): Promise<boolean> =>
  new Promise(done => {
    const socket = connect({ host: GAME_HOST, port, timeout: 3000 });
    const end = (ok: boolean) => {
      socket.destroy();
      done(ok);
    };
    socket.once('connect', () => end(true)).once('error', () => end(false)).once('timeout', () => end(false));
  });

/** The accounts playing through the proxy, or null when it does not say. */
async function playersOnline(): Promise<number | null> {
  try {
    const res = await fetch(`${PRESENCE_URL}/presence`, { signal: AbortSignal.timeout(3000) });
    const { online } = (await res.json()) as { online: unknown };
    return Array.isArray(online) ? online.length : null;
  } catch {
    return null;
  }
}

function statusMessage(up: boolean, players: number | null, tables: readonly Timetable[], now: number): Message {
  // `<t:N:R>` is drawn by Discord in each reader's own clock and language.
  const next = nextOpenings(tables, now).slice(0, 5).map(e => `${EVENTS[e.id].title.replace(/ abriu!|!/, '')} <t:${Math.round(e.at / 1000)}:R>`);
  return {
    embeds: [
      {
        title: up ? '🟢 MU MDx online' : '🔴 MU MDx fora do ar',
        description: `Jogue em ${PLAY_URL}`,
        color: up ? 0x3fae5a : 0xb3261e,
        fields: [
          ...(up && players !== null ? [{ name: 'Jogando agora', value: String(players), inline: true }] : []),
          ...(next.length ? [{ name: 'Próximos eventos', value: next.join('\n') }] : []),
        ],
        footer: { text: 'Atualizado a cada 2 minutos' },
      },
    ],
  };
}

async function readTables(sql: postgres.Sql): Promise<Timetable[] | null> {
  try {
    const rows = await sql<{ TypeId: string; IsActive: boolean; CustomConfiguration: string | null }[]>`
      SELECT "TypeId", "IsActive", "CustomConfiguration" FROM config."PlugInConfiguration"`;
    return rows.map(readTimetable).filter(t => t !== null);
  } catch (e) {
    console.warn(`discord: the timetables could not be read (${(e as Error).name})`);
    return null;
  }
}

/** A new `avatar.jpg` goes to both webhooks once; the status is posted again, since a message keeps the picture it had. */
async function wearPicture(state: State): Promise<void> {
  const jpeg = new Uint8Array(readFileSync(join(import.meta.dir, '../avatar.jpg')));
  const picture = createHash('sha256').update(jpeg).digest('hex');
  if (state.picture === picture) return;
  for (const hook of [EVENTS_HOOK, NEWS_HOOK]) if (hook && !(await dress(hook, jpeg))) return;
  if (EVENTS_HOOK && state.status) await remove(EVENTS_HOOK, state.status);
  state.status = null;
  state.picture = picture;
  saveState(state);
}

async function run(): Promise<void> {
  const sql = postgres(env.DATABASE_URL || 'postgres://postgres:admin@127.0.0.1:5432/openmu', { max: 1 });
  const state = readState();
  await wearPicture(state).catch(e => console.warn(`discord: ${(e as Error).name}`));
  const watch = new ServerWatch();
  const news = JSON.parse(readFileSync(join(import.meta.dir, '../news.json'), 'utf8')) as News[];
  let tables: Timetable[] = [];
  let since = Date.now();
  let readTablesAt = 0;

  for (let tick = 0; ; tick++) {
    try {
      if (tick >= readTablesAt) {
        const read = await readTables(sql);
        // A database that is still starting must not silence the rest: asked again in a minute.
        readTablesAt = tick + (read ? TABLES_EVERY : 4);
        tables = read ?? tables;
      }
      // Players come in through the proxy: without it the game is down for them, even with OpenMU running.
      const players = await playersOnline();
      const up = players !== null && (await Promise.all(GAME_PORTS.map(answers))).some(Boolean);
      const moment = watch.look(up);
      const now = Date.now();

      if (NEWS_HOOK) {
        if (moment === 'down') await post(NEWS_HOOK, { embeds: [{ title: '🔴 O servidor caiu ou está em manutenção', description: 'Avisamos aqui assim que voltar.', color: 0xb3261e }] });
        if (moment === 'back') await post(NEWS_HOOK, { embeds: [{ title: '🟢 O servidor voltou!', description: `Pode entrar: ${PLAY_URL}`, color: 0x3fae5a }] });
        for (const item of up ? unannounced(news, state.news) : []) {
          if (!(await post(NEWS_HOOK, newsMessage(item, PLAY_URL)))) break;
          state.news = item.id;
          saveState(state);
        }
      }

      if (EVENTS_HOOK) {
        for (const { id } of up ? openedBetween(tables, since, now) : []) {
          const { title, text, colour } = EVENTS[id];
          await post(EVENTS_HOOK, { embeds: [{ title, description: `${text}\n${PLAY_URL}`, color: colour }] });
        }
        if (tick % STATUS_EVERY === 0) {
          const message = statusMessage(watch.up, up ? players : null, tables, now);
          if (!state.status || !(await edit(EVENTS_HOOK, state.status, message))) {
            state.status = await post(EVENTS_HOOK, message);
            saveState(state);
          }
        }
      }
      since = now;
    } catch (e) {
      // The next tick tries again; the message never carries the webhook's address.
      console.warn(`discord: ${(e as Error).name}`);
    }
    await Bun.sleep(TICK_MS);
  }
}

for (const [name, url] of [['events', EVENTS_HOOK], ['news', NEWS_HOOK]] as const) {
  if (url && !isWebhook(url)) throw new Error(`The ${name} address is not a Discord webhook.`);
}
if (EVENTS_HOOK || NEWS_HOOK) await run();
console.info('discord: no channel connected (mu discord)');
// Stays up with nothing to do, so the stack counts it as running.
setInterval(() => {}, 2 ** 30);
