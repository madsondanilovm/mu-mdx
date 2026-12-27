import type en from './en';

export default {
  'arena.title': "PvP Aréna",
  'arena.month': "Žebříček měsíce",
  'arena.enter': "Jít do Arény",
  'arena.inside': "Teď ve městě: {count}",
  'arena.empty': "Tento měsíc ještě nikdo nevyhrál. Trůn je prázdný.",
  'arena.champion': "Šampion minulého měsíce: {name}",
  'arena.rules': "Bojuj na písku: bez PK a bez ztrát. Tribuny jsou bezpečné. Silnější soupeř dává víc bodů, stále tentýž brzy žádné.",
  'arena.record': "Výhry: {wins}, prohry: {losses}, nejlepší série: {best}",
  'arena.busy': "Teď do Arény nemůžeš.",
  'arena.win': "{winner} porazil hráče {loser} (+{points})",
  'arena.spree': "{name} je k nezastavení: {count} v řadě!",
  'arena.king': "{name} je novým králem Arény!",
} satisfies Partial<Record<keyof typeof en, string>>;
