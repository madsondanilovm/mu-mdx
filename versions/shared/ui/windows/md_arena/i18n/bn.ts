import type en from './en';

export default {
  'arena.title': "PvP অ্যারেনা",
  'arena.month': "এই মাসের র‍্যাঙ্কিং",
  'arena.enter': "অ্যারেনায় যান",
  'arena.inside': "এখন শহরে: {count}",
  'arena.empty': "এই মাসে কেউ জেতেনি। সিংহাসন খালি।",
  'arena.champion': "গত মাসের চ্যাম্পিয়ন: {name}",
  'arena.rules': "বালিতে লড়ুন: PK নেই, কিছু হারানোরও নেই। গ্যালারি নিরাপদ। শক্তিশালী প্রতিপক্ষকে হারালে বেশি পয়েন্ট, বারবার একই জনকে হারালে শিগগিরই কিছুই নয়।",
  'arena.record': "জয়: {wins}, পরাজয়: {losses}, সেরা ধারা: {best}",
  'arena.busy': "এখন অ্যারেনায় যাওয়া যাবে না।",
  'arena.win': "{winner} হারিয়েছে {loser}-কে (+{points})",
  'arena.spree': "{name} অপ্রতিরোধ্য: টানা {count}!",
  'arena.king': "{name} অ্যারেনার নতুন রাজা!",
} satisfies Partial<Record<keyof typeof en, string>>;
