import type en from './en';

export default {
  'pk.mode': 'Tryb PK',
  'pk.hint': 'Włączony: atakujesz innych graczy bez trzymania Ctrl. Twoja drużyna jest bezpieczna.',
} satisfies Partial<Record<keyof typeof en, string>>;
