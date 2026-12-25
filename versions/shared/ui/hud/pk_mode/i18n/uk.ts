import type en from './en';

export default {
  'pk.mode': 'Режим PK',
  'pk.hint': 'Увімкнено: ви атакуєте інших гравців, не утримуючи Ctrl. Ваша група в безпеці.',
} satisfies Partial<Record<keyof typeof en, string>>;
