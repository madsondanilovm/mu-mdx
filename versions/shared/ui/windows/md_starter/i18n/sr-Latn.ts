import type en from './en';

export default {
  'kit.title': 'Početni komplet',
  'kit.intro': 'Poklon MD Shopa za tvog prvog lika: osnovni odlični set +0 tvoje klase sa oružjem, prstenom i ogrlicom. Ide pravo u tvoj sef.',
  'kit.pick': 'Izaberi po jednu odličnu opciju za svaki deo',
  'kit.weapon': 'Oružje',
  'kit.armor': 'Set',
  'kit.shield': 'Štit',
  'kit.ring': 'Prsten',
  'kit.pendant': 'Ogrlica',
  'kit.claim': 'Pošalji u moj sef',
  'kit.done': 'Gotovo! Razgovaraj sa čuvarom sefa u gradu da uzmeš komplet.',
  'kit.vault': 'Sef je pun. Oslobodi mesto i pokušaj ponovo.',
  'kit.failed': 'Nije uspelo. Zatvori druge prozore i pokušaj ponovo.',
} satisfies Partial<Record<keyof typeof en, string>>;
