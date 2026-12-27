import type en from './en';

export default {
  'arena.title': "PvP-арена",
  'arena.month': "Рейтинг місяця",
  'arena.enter': "На арену",
  'arena.inside': "Зараз у місті: {count}",
  'arena.empty': "Цього місяця ще ніхто не переміг. Трон порожній.",
  'arena.champion': "Чемпіон минулого місяця: {name}",
  'arena.rules': "Бийтеся на піску: без PK і без втрат. Трибуни безпечні. За сильнішого суперника дають більше очок, а за того самого невдовзі не дають нічого.",
  'arena.record': "Перемоги: {wins}, поразки: {losses}, найкраща серія: {best}",
  'arena.busy': "Зараз не можна потрапити на арену.",
  'arena.win': "{winner} перемагає {loser} (+{points})",
  'arena.spree': "{name} не зупинити: {count} поспіль!",
  'arena.king': "{name}: новий король арени!",
} satisfies Partial<Record<keyof typeof en, string>>;
