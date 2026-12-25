import type en from './en';

export default {
  'pk.mode': 'PK modu',
  'pk.hint': 'Açık: Ctrl tuşunu basılı tutmadan diğer oyunculara saldırırsın. Grubun güvende.',
} satisfies Partial<Record<keyof typeof en, string>>;
