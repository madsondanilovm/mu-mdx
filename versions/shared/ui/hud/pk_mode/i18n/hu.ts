import type en from './en';

export default {
  'pk.mode': 'PK mód',
  'pk.hint': 'Bekapcsolva: Ctrl nyomva tartása nélkül támadsz más játékosokat. A csapatod biztonságban van.',
} satisfies Partial<Record<keyof typeof en, string>>;
