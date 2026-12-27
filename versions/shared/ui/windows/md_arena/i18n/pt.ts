import type en from './en';

export default {
  'arena.title': "Arena PvP",
  'arena.month': "Ranking do mês",
  'arena.enter': "Ir para a Arena",
  'arena.inside': "Na cidade agora: {count}",
  'arena.empty': "Ninguém venceu este mês. O trono está vazio.",
  'arena.champion': "Campeão do mês passado: {name}",
  'arena.rules': "Lute na areia: não dá PK e você não perde nada. A arquibancada é segura. Vencer um rival mais forte dá mais pontos, e vencer sempre o mesmo logo deixa de dar.",
  'arena.record': "{wins} vitórias, {losses} derrotas, melhor sequência {best}",
  'arena.busy': "Você não pode ir para a Arena agora.",
  'arena.win': "{winner} derrotou {loser} (+{points})",
  'arena.spree': "{name} está imparável: {count} seguidas!",
  'arena.king': "{name} é o novo Rei da Arena!",
} satisfies Partial<Record<keyof typeof en, string>>;
