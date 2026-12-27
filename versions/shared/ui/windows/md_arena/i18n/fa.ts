import type en from './en';

export default {
  'arena.title': "آرنای PvP",
  'arena.month': "رتبه‌بندی این ماه",
  'arena.enter': "رفتن به آرنا",
  'arena.inside': "اکنون در شهر: {count}",
  'arena.empty': "این ماه کسی پیروز نشده است. تخت خالی است.",
  'arena.champion': "قهرمان ماه گذشته: {name}",
  'arena.rules': "روی شن بجنگید: بدون PK و بدون از دست دادن چیزی. سکوها امن هستند. شکست حریف قوی‌تر امتیاز بیشتری دارد و شکست پیاپی یک نفر به‌زودی امتیازی ندارد.",
  'arena.record': "برد: {wins}، باخت: {losses}، بهترین زنجیره: {best}",
  'arena.busy': "اکنون نمی‌توانید به آرنا بروید.",
  'arena.win': "{winner} بر {loser} پیروز شد (+{points})",
  'arena.spree': "{name} مهارنشدنی است: {count} پیاپی!",
  'arena.king': "{name} پادشاه جدید آرناست!",
} satisfies Partial<Record<keyof typeof en, string>>;
