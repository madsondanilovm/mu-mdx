import type en from './en';

export default {
  'pk.mode': 'PK 模式',
  'pk.hint': '开启：无需按住 Ctrl 即可攻击其他玩家。你的队伍不受影响。',
} satisfies Partial<Record<keyof typeof en, string>>;
