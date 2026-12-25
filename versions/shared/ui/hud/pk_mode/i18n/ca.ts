import type en from './en';

export default {
  'pk.mode': 'Mode PK',
  'pk.hint': 'Activat: ataques altres jugadors sense mantenir Ctrl. El teu grup està fora de perill.',
} satisfies Partial<Record<keyof typeof en, string>>;
