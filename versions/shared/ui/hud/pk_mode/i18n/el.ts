import type en from './en';

export default {
  'pk.mode': 'Λειτουργία PK',
  'pk.hint': 'Ενεργή: επιτίθεσαι σε άλλους παίκτες χωρίς να κρατάς Ctrl. Η ομάδα σου είναι ασφαλής.',
} satisfies Partial<Record<keyof typeof en, string>>;
