import type en from './en';

export default {
  'pk.mode': 'PK 模式',
  'pk.hint': '開啟：無需按住 Ctrl 即可攻擊其他玩家。你的隊伍不受影響。',
} satisfies Partial<Record<keyof typeof en, string>>;
