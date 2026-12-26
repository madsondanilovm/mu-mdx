import type en from './en';

export default {
  'master.saved': 'Pilatutako Master Resetak',
  'master.total': 'Guztira eginak: {count}',
  'master.need': '50 reset bakoitzak Master Reset 1 balio du. Hurrengoak guztira {resets} reset, {level}. maila, {zen} zen eta PK gabe egotea eskatzen ditu. 1. mailara itzultzen zara, baina resetak, puntuak, objektuak, magiak, klasea eta Master Level gordetzen dituzu.',
  'master.now': 'Zure resetak: {resets} / {max}',
  'master.do': 'Egin Master Reset',
  'master.sure': 'Ziur zaude? Ez dago atzera bueltarik.',
  'master.price': 'Aukera bakoitzak 1, 2 edo 3 Master Reset balio du, objektuaren indarraren arabera, gehienez 3 aukerarekin. Zortea aukeratzat hartzen da.',
  'master.power': 'Egindako Master Reset bakoitzak, gastatuta edo ez, pertsonaia %1 indartsuagoa egiten du betiko kaltean, bizitzan eta ezkutuan, %50era arte. Zure bonusa orain: %{count}.',
  'master.gate': 'MD Shopen, +10 ~ +13 pieza onenak, bikainak eta 2. mailako hegoak txanponen truke 1 eta 3 Master Reset artean egin dituenari bakarrik saltzen zaizkio.',
  'master.wings': '3. mailako hegoek {count} Master Reset balio dute, 3 aukera arte.',
  'master.item': 'Armak, armadurak, ezkutuak eta hegoak +15 datoz; eraztunak eta zintzilikarioak +4.',
  'master.pick': 'Aukeratu objektu bat eta bere aukerak',
  'master.luck': 'Zortea',
  'master.claim': 'Trukatu {count} ordainduta',
  'master.short': 'Master Reset gehiago behar dituzu',
  'master.ok': 'Eginda! Objektua zure inbentarioan dago.',
  'master.bag': 'Zure inbentarioa beteta dago. Egin lekua eta saiatu berriro.',
  'master.failed': 'Ez du funtzionatu. Egiaztatu baldintzak, itxi beste leihoak eta saiatu berriro.',
} satisfies Partial<Record<keyof typeof en, string>>;
