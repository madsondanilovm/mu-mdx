import type en from './en';

export default {
  'kit.title': 'Kit iniziale',
  'kit.intro': 'Un regalo del MD Shop per il tuo primo personaggio: un set base eccellente +0 della tua classe, con arma, anello e ciondolo. Va dritto nel tuo deposito.',
  'kit.pick': 'Scegli un\'opzione eccellente per ogni parte',
  'kit.weapon': 'Arma',
  'kit.armor': 'Set',
  'kit.shield': 'Scudo',
  'kit.ring': 'Anello',
  'kit.pendant': 'Ciondolo',
  'kit.claim': 'Invia al mio deposito',
  'kit.done': 'Fatto! Parla con il custode del deposito in città per prendere il kit.',
  'kit.vault': 'Il deposito è pieno. Libera spazio e riprova.',
  'kit.failed': 'Non ha funzionato. Chiudi le altre finestre e riprova.',
} satisfies Partial<Record<keyof typeof en, string>>;
