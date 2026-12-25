import type en from './en';

export default {
  'master.saved': 'Összegyűjtött Master Resetek',
  'master.total': 'Összesen megtett: {count}',
  'master.need': 'Kell hozzá {resets} reset, {level}. szint, {zen} zen, és ne legyen PK. A resetek, a szint és a pontok visszaállnak az elejére. A tárgyak, varázslatok, kaszt és Master Level megmarad.',
  'master.now': 'Resetjeid: {resets} / {max}',
  'master.do': 'Master Reset végrehajtása',
  'master.sure': 'Biztos vagy benne? Nincs visszaút.',
  'master.price': '1 Master Reset = 1 választott tárgy 1 tulajdonsággal, 2 = 2 tulajdonság, 3 = 3 tulajdonság (a legtöbb). A szerencse is tulajdonságnak számít.',
  'master.wings': 'A 3. szintű szárny ára {count} Master Reset, legfeljebb 3 tulajdonsággal.',
  'master.item': 'A fegyver, páncél, pajzs és szárny +15, a gyűrű és medál +4.',
  'master.pick': 'Válassz egy tárgyat és a tulajdonságait',
  'master.luck': 'Szerencse',
  'master.claim': 'Beváltás {count} áron',
  'master.short': 'Több Master Reset kell',
  'master.ok': 'Kész! A tárgy a táskádban van.',
  'master.bag': 'A táskád tele van. Csinálj helyet, és próbáld újra.',
  'master.failed': 'Nem sikerült. Ellenőrizd a feltételeket, zárd be a többi ablakot, és próbáld újra.',
} satisfies Partial<Record<keyof typeof en, string>>;
