import type en from './en';

export default {
  'kit.title': 'Kit inicial',
  'kit.intro': 'Un regal de l\'MD Shop per al teu primer personatge: un set bàsic excel·lent +0 de la teva classe, amb arma, anell i penjoll. Va directe al teu bagul.',
  'kit.pick': 'Tria una opció excel·lent per a cada part',
  'kit.weapon': 'Arma',
  'kit.armor': 'Set',
  'kit.shield': 'Escut',
  'kit.ring': 'Anell',
  'kit.pendant': 'Penjoll',
  'kit.claim': 'Enviar al meu bagul',
  'kit.done': 'Fet! Parla amb el guardià del bagul a la ciutat per agafar el kit.',
  'kit.vault': 'El teu bagul és ple. Allibera espai i torna-ho a provar.',
  'kit.failed': 'No ha funcionat. Tanca les altres finestres i torna-ho a provar.',
} satisfies Partial<Record<keyof typeof en, string>>;
