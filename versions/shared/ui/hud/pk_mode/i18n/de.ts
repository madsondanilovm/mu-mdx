import type en from './en';

export default {
  'pk.mode': 'PK-Modus',
  'pk.hint': 'An: Du greifst andere Spieler an, ohne Strg zu halten. Deine Gruppe bleibt verschont.',
} satisfies Partial<Record<keyof typeof en, string>>;
