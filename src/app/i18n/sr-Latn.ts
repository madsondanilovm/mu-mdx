/** sr-Latn text of `src/app`. */

import type en from './en';

export default {
  'notify.wsError': 'Greška WebSocket veze',
  'notify.connectionLost': 'Veza sa serverom je prekinuta',
  'notify.serverListLost': 'Veza sa listom servera je prekinuta',
  'notify.helperStarted': 'MU Helper je pokrenut',
  'notify.helperStopped': 'MU Helper je zaustavljen',
  'notify.helperSafeZone': 'MU Helper ne može da se pokrene u sigurnoj zoni',
  'notify.helperCost': 'MU Helper je potrošio {total} Zen',
  'notify.zenCap': 'Ne možeš da nosiš više od 2.000.000.000 Zen',
  'notify.cannotSell': 'Ovaj predmet ne može da se proda',
  'notify.merchantRefuses': 'Trgovac ne želi taj predmet',
  'notify.learnedSkill': 'Naučena veština: {name}',
  'notify.storageOpen': 'Ne možeš da koristiš predmete dok je skladište otvoreno',
  'notify.upgradeNeedsServer': 'Za unapređivanje je potreban server',
  'notify.noAnswerRestored': 'Server nije odgovorio: predmet je vraćen',
  'notify.cannotBuy': 'Ne možeš da kupiš taj predmet',
  'notify.updateAvailable':
    'Izašla je nova verzija: stranica će se ponovo učitati kada se vratiš na listu servera.',
  'update.title': 'Veza je prekinuta radi ažuriranja igre',
  'update.needed': 'Potrebno je ažuriranje',
  'update.text': 'Nova verzija je spremna. Klikni da ažuriraš i vratiš se u igru.',
  'update.waiting': 'Ažuriranje se instalira. Traje oko dva minuta, a dugme se pali kada bude spremno.',
  'update.button': 'Ažuriraj igru',
  'update.soon': 'Ažuriranje igre za {seconds} sekundi. Veza će biti prekinuta; tvoj lik je sačuvan.',
} satisfies Partial<Record<keyof typeof en, string>>;
