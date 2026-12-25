import type en from './en';

export default {
  'master.saved': 'Sakupljeni Master Reseti',
  'master.total': 'Ukupno urađeno: {count}',
  'master.need': 'Traži {resets} reseta, nivo {level}, {zen} zena i da nemaš PK. Reseti, nivo i poeni se vraćaju na početak. Predmeti, čarolije, klasa i Master Level ostaju.',
  'master.now': 'Tvoji reseti: {resets} od {max}',
  'master.do': 'Uradi Master Reset',
  'master.sure': 'Da li si siguran? Nema povratka.',
  'master.price': '1 Master Reset = 1 predmet po izboru sa 1 opcijom, 2 = 2 opcije, 3 = 3 opcije (najviše). Sreća se računa kao opcija.',
  'master.wings': 'Krila nivoa 3 koštaju {count} Master Reseta, sa najviše 3 opcije.',
  'master.item': 'Oružje, oklopi, štitovi i krila dolaze +15, prstenje i ogrlice +4.',
  'master.pick': 'Izaberi predmet i njegove opcije',
  'master.luck': 'Sreća',
  'master.claim': 'Zameni za {count}',
  'master.short': 'Nedostaju ti Master Reseti',
  'master.ok': 'Gotovo! Predmet je u tvom inventaru.',
  'master.bag': 'Inventar je pun. Oslobodi mesto i pokušaj ponovo.',
  'master.failed': 'Nije uspelo. Proveri uslove, zatvori druge prozore i pokušaj ponovo.',
} satisfies Partial<Record<keyof typeof en, string>>;
