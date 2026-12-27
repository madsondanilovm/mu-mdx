import type en from './en';

export default {
  'arena.title': "Arena PvP",
  'arena.month': "Classifica del mese",
  'arena.enter': "Vai all’Arena",
  'arena.inside': "Ora in città: {count}",
  'arena.empty': "Nessuno ha vinto questo mese. Il trono è vuoto.",
  'arena.champion': "Campione del mese scorso: {name}",
  'arena.rules': "Combatti sulla sabbia: niente PK e nulla da perdere. Gli spalti sono sicuri. Battere un rivale più forte dà più punti, battere sempre lo stesso presto non ne dà.",
  'arena.record': "{wins} vittorie, {losses} sconfitte, serie migliore {best}",
  'arena.busy': "Ora non puoi andare all’Arena.",
  'arena.win': "{winner} ha sconfitto {loser} (+{points})",
  'arena.spree': "{name} è inarrestabile: {count} di fila!",
  'arena.king': "{name} è il nuovo Re dell’Arena!",
} satisfies Partial<Record<keyof typeof en, string>>;
