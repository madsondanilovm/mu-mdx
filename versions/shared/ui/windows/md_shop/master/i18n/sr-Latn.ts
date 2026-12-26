import type en from './en';

export default {
  'master.saved': 'Sakupljeni Master Reseti',
  'master.total': 'Ukupno urađeno: {count}',
  'master.need': 'Svakih 50 resetova vredi 1 Master Reset. Sledeći traži ukupno {resets} resetova, nivo {level}, {zen} zena i da nemaš PK. Vraćaš se na nivo 1, ali zadržavaš resetove, poene, predmete, magije, klasu i Master Level.',
  'master.now': 'Tvoji reseti: {resets} od {max}',
  'master.do': 'Uradi Master Reset',
  'master.sure': 'Da li si siguran? Nema povratka.',
  'master.price': 'Svaka opcija košta 1, 2 ili 3 Master Reseta, prema snazi predmeta, najviše 3 opcije. Sreća se računa kao opcija.',
  'master.power': 'Svaki urađen Master Reset, potrošen ili ne, zauvek čini lika 1% jačim u šteti, životu i štitu, do 50%. Tvoj bonus sada: {count}%.',
  'master.gate': 'U MD Shopu se najbolji +10 ~ +13 delovi, odlični delovi i krila nivoa 2 prodaju za novčiće samo onima koji su već uradili 1 do 3 Master Reseta.',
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
