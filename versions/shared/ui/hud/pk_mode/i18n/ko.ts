import type en from './en';

export default {
  'pk.mode': 'PK 모드',
  'pk.hint': '켜짐: Ctrl을 누르지 않고 다른 플레이어를 공격합니다. 파티원은 안전합니다.',
} satisfies Partial<Record<keyof typeof en, string>>;
