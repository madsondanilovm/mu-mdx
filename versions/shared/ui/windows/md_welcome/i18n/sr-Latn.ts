import type en from './en';

export default {
  'welcome.title': 'Dobro došao u MU MDx!',
  'welcome.language': 'Izaberi jezik',
  'welcome.discord': 'Pitanja, greške, događaji i ekipa za lov: uđi na Discord igre.',
  'welcome.more': 'SAZNAJ VIŠE: klikni na {tab}, na levoj strani ekrana.',
  'welcome.start': 'Počni da igraš',
} satisfies Partial<Record<keyof typeof en, string>>;
