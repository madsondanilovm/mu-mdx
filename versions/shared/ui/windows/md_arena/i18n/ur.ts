import type en from './en';

export default {
  'arena.title': "PvP میدان",
  'arena.month': "اس ماہ کی درجہ بندی",
  'arena.enter': "میدان میں جائیں",
  'arena.inside': "اس وقت شہر میں: {count}",
  'arena.empty': "اس ماہ کوئی نہیں جیتا۔ تخت خالی ہے۔",
  'arena.champion': "پچھلے ماہ کا چیمپئن: {name}",
  'arena.rules': "ریت پر لڑیں: نہ PK، نہ کوئی نقصان۔ نشستیں محفوظ ہیں۔ مضبوط حریف کو ہرانے پر زیادہ پوائنٹس ملتے ہیں، بار بار اسی کو ہرانے پر جلد کچھ نہیں ملتا۔",
  'arena.record': "جیت: {wins}، ہار: {losses}، بہترین سلسلہ: {best}",
  'arena.busy': "آپ ابھی میدان میں نہیں جا سکتے۔",
  'arena.win': "{winner} نے {loser} کو ہرایا (+{points})",
  'arena.spree': "{name} کو روکنا ناممکن: لگاتار {count}!",
  'arena.king': "{name} میدان کا نیا بادشاہ ہے!",
} satisfies Partial<Record<keyof typeof en, string>>;
