import type en from './en';

export default {
  'pk.mode': 'PK mode',
  'pk.hint': 'Naka-on: umaatake ka sa ibang manlalaro nang hindi pinipindot ang Ctrl. Ligtas ang party mo.',
} satisfies Partial<Record<keyof typeof en, string>>;
