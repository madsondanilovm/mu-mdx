import type en from './en';

export default {
  'pk.mode': 'Modo PK',
  'pk.hint': 'Ligado: você ataca outros jogadores sem segurar Ctrl. Seu grupo fica a salvo.',
} satisfies Partial<Record<keyof typeof en, string>>;
