import type en from './en';

export default {
  'pk.mode': 'Modo PK',
  'pk.hint': 'Activado: atacas a otros jugadores sin mantener Ctrl. Tu grupo está a salvo.',
} satisfies Partial<Record<keyof typeof en, string>>;
