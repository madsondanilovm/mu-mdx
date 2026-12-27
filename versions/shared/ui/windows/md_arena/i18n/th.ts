import type en from './en';

export default {
  'arena.title': "สนามประลอง PvP",
  'arena.month': "อันดับประจำเดือน",
  'arena.enter': "ไปสนามประลอง",
  'arena.inside': "อยู่ในเมืองตอนนี้: {count}",
  'arena.empty': "เดือนนี้ยังไม่มีใครชนะ บัลลังก์ยังว่าง",
  'arena.champion': "แชมป์เดือนที่แล้ว: {name}",
  'arena.rules': "สู้บนพื้นทราย: ไม่ติด PK และไม่เสียอะไร อัฒจันทร์ปลอดภัย ชนะคู่ต่อสู้ที่แกร่งกว่าได้แต้มมากกว่า ชนะคนเดิมซ้ำ ๆ จะไม่ได้แต้มในไม่ช้า",
  'arena.record': "ชนะ {wins} แพ้ {losses} ชนะติดต่อกันสูงสุด {best}",
  'arena.busy': "ตอนนี้ไปสนามประลองไม่ได้",
  'arena.win': "{winner} ชนะ {loser} (+{points})",
  'arena.spree': "{name} หยุดไม่อยู่: ชนะติดต่อกัน {count}!",
  'arena.king': "{name} คือราชาสนามประลองคนใหม่!",
} satisfies Partial<Record<keyof typeof en, string>>;
