import type en from './en';

export default {
  'arena.title': "Arena PvP",
  'arena.month': "Classificació del mes",
  'arena.enter': "Ves a l’Arena",
  'arena.inside': "Ara a la ciutat: {count}",
  'arena.empty': "Ningú no ha guanyat aquest mes. El tron és buit.",
  'arena.champion': "Campió del mes passat: {name}",
  'arena.rules': "Lluita a la sorra: sense PK i sense perdre res. Les grades són segures. Vèncer un rival més fort dona més punts, i vèncer sempre el mateix aviat no en dona cap.",
  'arena.record': "{wins} victòries, {losses} derrotes, millor ratxa {best}",
  'arena.busy': "Ara no pots anar a l’Arena.",
  'arena.win': "{winner} ha derrotat {loser} (+{points})",
  'arena.spree': "{name} és imparable: {count} seguides!",
  'arena.king': "{name} és el nou Rei de l’Arena!",
} satisfies Partial<Record<keyof typeof en, string>>;
