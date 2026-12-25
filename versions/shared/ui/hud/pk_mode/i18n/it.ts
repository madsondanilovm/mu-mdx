import type en from './en';

export default {
  'pk.mode': 'Modalità PK',
  'pk.hint': 'Attiva: attacchi gli altri giocatori senza tenere premuto Ctrl. Il tuo gruppo è al sicuro.',
} satisfies Partial<Record<keyof typeof en, string>>;
