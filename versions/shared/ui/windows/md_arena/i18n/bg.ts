import type en from './en';

export default {
  'arena.title': "PvP арена",
  'arena.month': "Класация за месеца",
  'arena.enter': "Към арената",
  'arena.inside': "Сега в града: {count}",
  'arena.empty': "Този месец никой не е победил. Тронът е празен.",
  'arena.champion': "Шампион за миналия месец: {name}",
  'arena.rules': "Бий се на пясъка: без PK и без загуби. Трибуните са безопасни. По-силен съперник носи повече точки, а все същият скоро не носи нищо.",
  'arena.record': "Победи: {wins}, загуби: {losses}, най-добра серия: {best}",
  'arena.busy': "Сега не можеш да отидеш на арената.",
  'arena.win': "{winner} победи {loser} (+{points})",
  'arena.spree': "{name} е неудържим: {count} поред!",
  'arena.king': "{name} е новият крал на арената!",
} satisfies Partial<Record<keyof typeof en, string>>;
