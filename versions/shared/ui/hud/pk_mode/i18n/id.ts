import type en from './en';

export default {
  'pk.mode': 'Mode PK',
  'pk.hint': 'Aktif: kamu menyerang pemain lain tanpa menahan Ctrl. Party-mu aman.',
} satisfies Partial<Record<keyof typeof en, string>>;
