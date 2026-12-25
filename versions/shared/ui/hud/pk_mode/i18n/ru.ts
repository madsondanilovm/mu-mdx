import type en from './en';

export default {
  'pk.mode': 'Режим PK',
  'pk.hint': 'Включён: вы атакуете других игроков, не удерживая Ctrl. Ваша группа в безопасности.',
} satisfies Partial<Record<keyof typeof en, string>>;
