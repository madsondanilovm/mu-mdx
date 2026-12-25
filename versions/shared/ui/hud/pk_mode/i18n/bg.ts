import type en from './en';

export default {
  'pk.mode': 'Режим PK',
  'pk.hint': 'Включен: атакуваш други играчи, без да държиш Ctrl. Групата ти е в безопасност.',
} satisfies Partial<Record<keyof typeof en, string>>;
