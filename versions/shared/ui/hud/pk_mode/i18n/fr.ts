import type en from './en';

export default {
  'pk.mode': 'Mode PK',
  'pk.hint': 'Activé : vous attaquez les autres joueurs sans maintenir Ctrl. Votre groupe est épargné.',
} satisfies Partial<Record<keyof typeof en, string>>;
