import type en from './en';

export default {
  'arena.title': "Arena PvP",
  'arena.month': "Clasamentul lunii",
  'arena.enter': "Mergi în Arenă",
  'arena.inside': "Acum în oraș: {count}",
  'arena.empty': "Nimeni nu a câștigat luna aceasta. Tronul e gol.",
  'arena.champion': "Campionul lunii trecute: {name}",
  'arena.rules': "Luptă pe nisip: fără PK și fără pierderi. Tribunele sunt sigure. Un rival mai puternic aduce mai multe puncte, iar același rival învins mereu nu mai aduce nimic.",
  'arena.record': "{wins} victorii, {losses} înfrângeri, cea mai bună serie {best}",
  'arena.busy': "Nu poți merge acum în Arenă.",
  'arena.win': "{winner} l-a învins pe {loser} (+{points})",
  'arena.spree': "{name} e de neoprit: {count} la rând!",
  'arena.king': "{name} este noul Rege al Arenei!",
} satisfies Partial<Record<keyof typeof en, string>>;
