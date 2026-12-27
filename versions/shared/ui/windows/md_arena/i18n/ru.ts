import type en from './en';

export default {
  'arena.title': "PvP-арена",
  'arena.month': "Рейтинг месяца",
  'arena.enter': "На арену",
  'arena.inside': "Сейчас в городе: {count}",
  'arena.empty': "В этом месяце ещё никто не побеждал. Трон пуст.",
  'arena.champion': "Чемпион прошлого месяца: {name}",
  'arena.rules': "Сражайтесь на песке: без PK и без потерь. Трибуны безопасны. За сильного соперника дают больше очков, а за одного и того же скоро не дают ничего.",
  'arena.record': "Победы: {wins}, поражения: {losses}, лучшая серия: {best}",
  'arena.busy': "Сейчас нельзя попасть на арену.",
  'arena.win': "{winner} побеждает {loser} (+{points})",
  'arena.spree': "{name} не остановить: {count} подряд!",
  'arena.king': "{name}: новый король арены!",
} satisfies Partial<Record<keyof typeof en, string>>;
