import type en from './en';

export default {
  'master.saved': 'Master Resets acumulats',
  'master.total': 'Fets en total: {count}',
  'master.need': 'Demana {resets} resets, nivell {level}, {zen} de zen i no tenir PK. Els resets, el nivell i els punts tornen a l\'inici. Conserves objectes, màgies, classe i Master Level.',
  'master.now': 'Els teus resets: {resets} de {max}',
  'master.do': 'Fer el Master Reset',
  'master.sure': 'N\'estàs segur? No hi ha marxa enrere.',
  'master.price': '1 Master Reset = 1 objecte a triar amb 1 opció, 2 = 2 opcions, 3 = 3 opcions (el màxim). La sort compta com a opció.',
  'master.wings': 'Les ales de nivell 3 costen {count} Master Resets, amb fins a 3 opcions.',
  'master.item': 'Armes, armadures, escuts i ales vénen a +15; anells i penjolls a +4.',
  'master.pick': 'Tria un objecte i les seves opcions',
  'master.luck': 'Sort',
  'master.claim': 'Bescanviar per {count}',
  'master.short': 'Et falten Master Resets',
  'master.ok': 'Fet! L\'objecte és al teu inventari.',
  'master.bag': 'El teu inventari és ple. Allibera espai i torna-ho a provar.',
  'master.failed': 'No ha funcionat. Revisa els requisits, tanca les altres finestres i torna-ho a provar.',
} satisfies Partial<Record<keyof typeof en, string>>;
