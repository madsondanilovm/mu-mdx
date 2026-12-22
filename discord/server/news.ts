import type { Message } from './webhook';

/** One update in `discord/news.json`, newest first. */
export type News = { id: string; title: string; added?: string[]; fixed?: string[] };

const list = (lines: readonly string[]) => lines.map(l => `• ${l}`).join('\n');

export function newsMessage(news: News, playUrl: string): Message {
  const fields = [
    ...(news.added?.length ? [{ name: '✨ Novidades', value: list(news.added) }] : []),
    ...(news.fixed?.length ? [{ name: '🛠️ Correções', value: list(news.fixed) }] : []),
  ];
  return { embeds: [{ title: `📢 ${news.title}`, color: 0xe2541b, fields, footer: { text: `Aperte Ctrl+F5 para carregar a versão nova · ${playUrl}` } }] };
}

/** What has not been announced, oldest first. A first run announces only the newest. */
export function unannounced(all: readonly News[], last: string | null): News[] {
  if (!all.length) return [];
  const at = last === null ? -1 : all.findIndex(n => n.id === last);
  return at < 0 ? [all[0]] : all.slice(0, at).reverse();
}
