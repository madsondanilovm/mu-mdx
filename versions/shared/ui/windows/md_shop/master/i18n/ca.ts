import type en from './en';

export default {
  'master.saved': 'Master Resets acumulats',
  'master.total': 'Fets en total: {count}',
  'master.need': 'Cada 50 resets valen 1 Master Reset. El pròxim demana {resets} resets en total, nivell {level}, {zen} de zen i estar sense PK. Tornes al nivell 1, però conserves els resets, punts, objectes, màgies, classe i Master Level.',
  'master.now': 'Els teus resets: {resets} de {max}',
  'master.do': 'Fer el Master Reset',
  'master.sure': 'N\'estàs segur? No hi ha marxa enrere.',
  'master.price': 'Cada opció costa 1, 2 o 3 Master Resets, segons la força de l\'objecte, amb 3 opcions com a màxim. La sort compta com a opció.',
  'master.power': 'Cada Master Reset fet, gastat o no, fa el personatge un 1% més fort per sempre en dany, vida i escut, fins al 50%. El teu bonus ara: {count}%.',
  'master.gate': 'Al MD Shop, les millors peces +10 ~ +13, les excel·lents i les ales de nivell 2 només es venen per monedes a qui ja ha fet d\'1 a 3 Master Resets.',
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
