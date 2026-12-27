import type en from './en';

export default {
  'arena.title': "PvP Aréna",
  'arena.month': "A hónap ranglistája",
  'arena.enter': "Irány az Aréna",
  'arena.inside': "Most a városban: {count}",
  'arena.empty': "Ebben a hónapban még senki sem győzött. A trón üres.",
  'arena.champion': "A múlt hónap bajnoka: {name}",
  'arena.rules': "Harcolj a homokon: nincs PK, és semmit sem veszítesz. A lelátó biztonságos. Az erősebb ellenfél több pontot ér, mindig ugyanaz viszont hamar semmit.",
  'arena.record': "{wins} győzelem, {losses} vereség, legjobb sorozat {best}",
  'arena.busy': "Most nem mehetsz az Arénába.",
  'arena.win': "{winner} legyőzte: {loser} (+{points})",
  'arena.spree': "{name} megállíthatatlan: {count} egymás után!",
  'arena.king': "{name} az Aréna új királya!",
} satisfies Partial<Record<keyof typeof en, string>>;
