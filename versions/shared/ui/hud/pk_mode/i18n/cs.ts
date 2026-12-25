import type en from './en';

export default {
  'pk.mode': 'Režim PK',
  'pk.hint': 'Zapnuto: útočíš na ostatní hráče bez držení Ctrl. Tvoje skupina je v bezpečí.',
} satisfies Partial<Record<keyof typeof en, string>>;
