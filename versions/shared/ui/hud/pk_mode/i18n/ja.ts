import type en from './en';

export default {
  'pk.mode': 'PKモード',
  'pk.hint': 'オン: Ctrlを押さずに他のプレイヤーを攻撃します。パーティーは対象外です。',
} satisfies Partial<Record<keyof typeof en, string>>;
