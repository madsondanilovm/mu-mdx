import type en from './en';

export default {
  'arena.title': "PvP Arena",
  'arena.month': "Hilabeteko sailkapena",
  'arena.enter': "Joan Arenara",
  'arena.inside': "Orain hirian: {count}",
  'arena.empty': "Inork ez du irabazi hilabete honetan. Tronua hutsik dago.",
  'arena.champion': "Joan den hilabeteko txapelduna: {name}",
  'arena.rules': "Borrokatu hondarrean: PKrik ez eta ez duzu ezer galtzen. Harmailak seguruak dira. Aurkari indartsuago bat garaitzeak puntu gehiago ematen ditu; beti bera garaitzeak laster ez du ezer emango.",
  'arena.record': "{wins} garaipen, {losses} porrot, bolada onena {best}",
  'arena.busy': "Orain ezin zara Arenara joan.",
  'arena.win': "{winner} nagusitu zaio honi: {loser} (+{points})",
  'arena.spree': "{name} geldiezina da: {count} jarraian!",
  'arena.king': "{name} da Arenako errege berria!",
} satisfies Partial<Record<keyof typeof en, string>>;
