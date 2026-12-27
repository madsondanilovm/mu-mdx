import type en from './en';

export default {
  'arena.title': "Arena PvP",
  'arena.month': "Ranking miesiąca",
  'arena.enter': "Idź na Arenę",
  'arena.inside': "Teraz w mieście: {count}",
  'arena.empty': "Nikt nie wygrał w tym miesiącu. Tron jest pusty.",
  'arena.champion': "Mistrz zeszłego miesiąca: {name}",
  'arena.rules': "Walcz na piasku: bez PK i bez strat. Trybuny są bezpieczne. Silniejszy rywal daje więcej punktów, a ciągle ten sam wkrótce nie daje żadnych.",
  'arena.record': "Wygrane: {wins}, porażki: {losses}, najlepsza seria: {best}",
  'arena.busy': "Nie możesz teraz iść na Arenę.",
  'arena.win': "{winner} pokonuje gracza {loser} (+{points})",
  'arena.spree': "{name} jest nie do zatrzymania: {count} z rzędu!",
  'arena.king': "{name} jest nowym Królem Areny!",
} satisfies Partial<Record<keyof typeof en, string>>;
