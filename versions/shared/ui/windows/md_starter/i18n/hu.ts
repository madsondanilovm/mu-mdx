import type en from './en';

export default {
  'kit.title': 'Kezdőcsomag',
  'kit.intro': 'Az MD Shop ajándéka az első karakterednek: kasztodhoz illő alap kiváló +0 szett fegyverrel, gyűrűvel és medállal. Egyenesen a raktáradba kerül.',
  'kit.pick': 'Válassz minden részhez egy kiváló tulajdonságot',
  'kit.weapon': 'Fegyver',
  'kit.armor': 'Szett',
  'kit.shield': 'Pajzs',
  'kit.ring': 'Gyűrű',
  'kit.pendant': 'Medál',
  'kit.claim': 'Küldés a raktáramba',
  'kit.done': 'Kész! Beszélj a városban a raktárőrrel, és vedd át a csomagod.',
  'kit.vault': 'A raktárad tele van. Csinálj helyet, és próbáld újra.',
  'kit.failed': 'Nem sikerült. Zárd be a többi ablakot, és próbáld újra.',
} satisfies Partial<Record<keyof typeof en, string>>;
