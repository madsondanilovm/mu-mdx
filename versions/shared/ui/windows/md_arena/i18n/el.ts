import type en from './en';

export default {
  'arena.title': "Αρένα PvP",
  'arena.month': "Κατάταξη του μήνα",
  'arena.enter': "Πήγαινε στην Αρένα",
  'arena.inside': "Τώρα στην πόλη: {count}",
  'arena.empty': "Κανείς δεν έχει νικήσει αυτόν τον μήνα. Ο θρόνος είναι άδειος.",
  'arena.champion': "Πρωταθλητής του περασμένου μήνα: {name}",
  'arena.rules': "Πολέμησε στην άμμο: χωρίς PK και χωρίς απώλειες. Οι κερκίδες είναι ασφαλείς. Ο δυνατότερος αντίπαλος δίνει περισσότερους πόντους, ο ίδιος ξανά και ξανά σύντομα κανέναν.",
  'arena.record': "{wins} νίκες, {losses} ήττες, καλύτερο σερί {best}",
  'arena.busy': "Δεν μπορείς να πας στην Αρένα τώρα.",
  'arena.win': "{winner} νίκησε: {loser} (+{points})",
  'arena.spree': "{name}: ασταμάτητος με {count} στη σειρά!",
  'arena.king': "{name}: ο νέος Βασιλιάς της Αρένας!",
} satisfies Partial<Record<keyof typeof en, string>>;
