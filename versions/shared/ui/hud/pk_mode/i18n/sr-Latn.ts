import type en from './en';

export default {
  'pk.mode': 'PK režim',
  'pk.hint': 'Uključeno: napadaš druge igrače bez držanja tastera Ctrl. Tvoja grupa je bezbedna.',
} satisfies Partial<Record<keyof typeof en, string>>;
