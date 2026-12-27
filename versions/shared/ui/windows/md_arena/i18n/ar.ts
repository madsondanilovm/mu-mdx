import type en from './en';

export default {
  'arena.title': "ساحة القتال",
  'arena.month': "ترتيب الشهر",
  'arena.enter': "اذهب إلى الساحة",
  'arena.inside': "في المدينة الآن: {count}",
  'arena.empty': "لم يفز أحد هذا الشهر. العرش خالٍ.",
  'arena.champion': "بطل الشهر الماضي: {name}",
  'arena.rules': "قاتل على الرمل: دون PK ودون خسارة. المدرجات آمنة. هزيمة خصم أقوى تمنح نقاطًا أكثر، وتكرار هزيمة الخصم نفسه يتوقف سريعًا عن منح النقاط.",
  'arena.record': "انتصارات: {wins}، هزائم: {losses}، أفضل سلسلة: {best}",
  'arena.busy': "لا يمكنك الذهاب إلى الساحة الآن.",
  'arena.win': "{winner} هزم {loser} (+{points})",
  'arena.spree': "{name} لا يُوقَف: {count} على التوالي!",
  'arena.king': "{name} هو ملك الساحة الجديد!",
} satisfies Partial<Record<keyof typeof en, string>>;
