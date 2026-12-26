import type en from './en';

export default {
  'welcome.title': 'Selamat datang di MU MDx!',
  'welcome.language': 'Pilih bahasa',
  'welcome.discord': 'Pertanyaan, bug, event dan teman berburu: gabung ke Discord game ini.',
  'welcome.more': 'SELENGKAPNYA: klik {tab} di kiri layar.',
  'welcome.start': 'Mulai bermain',
} satisfies Partial<Record<keyof typeof en, string>>;
