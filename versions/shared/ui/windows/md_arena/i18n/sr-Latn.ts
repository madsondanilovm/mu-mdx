import type en from './en';

export default {
  'arena.title': "PvP Arena",
  'arena.month': "Rang-lista meseca",
  'arena.enter': "Idi u Arenu",
  'arena.inside': "Sada u gradu: {count}",
  'arena.empty': "Niko nije pobedio ovog meseca. Tron je prazan.",
  'arena.champion': "Šampion prošlog meseca: {name}",
  'arena.rules': "Bori se na pesku: bez PK i bez gubitaka. Tribine su bezbedne. Jači rival donosi više poena, a stalno isti uskoro nijedan.",
  'arena.record': "Pobede: {wins}, porazi: {losses}, najbolji niz: {best}",
  'arena.busy': "Sada ne možeš u Arenu.",
  'arena.win': "{winner} je pobedio igrača {loser} (+{points})",
  'arena.spree': "{name} je nezaustavljiv: {count} zaredom!",
  'arena.king': "{name} je novi Kralj Arene!",
} satisfies Partial<Record<keyof typeof en, string>>;
