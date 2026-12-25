import type en from './en';

export default {
  'kit.title': '新手禮包',
  'kit.intro': 'MD Shop 送給你第一個角色的禮物：你職業的基礎卓越 +0 套裝，附武器、戒指和項鍊。直接放入你的倉庫。',
  'kit.pick': '為每個部位選擇一條卓越屬性',
  'kit.weapon': '武器',
  'kit.armor': '套裝',
  'kit.shield': '盾牌',
  'kit.ring': '戒指',
  'kit.pendant': '項鍊',
  'kit.claim': '傳送到我的倉庫',
  'kit.done': '完成！請與城裡的倉庫管理員對話領取禮包。',
  'kit.vault': '倉庫已滿。請騰出空間後重試。',
  'kit.failed': '未能成功。請關閉其他視窗後重試。',
} satisfies Partial<Record<keyof typeof en, string>>;
