import type en from './en';

export default {
  'master.saved': 'Összegyűjtött Master Resetek',
  'master.total': 'Összesen megtett: {count}',
  'master.need': 'Minden 50 reset 1 Master Resetet ér. A következőhöz összesen {resets} reset, {level}. szint, {zen} zen kell, PK nélkül. Visszakerülsz az 1. szintre, de a resetjeid, pontjaid, tárgyaid, varázslataid, kasztod és Master Leveled megmarad.',
  'master.now': 'Resetjeid: {resets} / {max}',
  'master.do': 'Master Reset végrehajtása',
  'master.sure': 'Biztos vagy benne? Nincs visszaút.',
  'master.price': 'Minden opció 1, 2 vagy 3 Master Resetbe kerül a tárgy erejétől függően, legfeljebb 3 opcióval. A szerencse is opciónak számít.',
  'master.power': 'Minden megcsinált Master Reset, elköltve vagy sem, örökre 1%-kal erősebbé teszi a karaktert sebzésben, életben és pajzsban, legfeljebb 50%-ig. A bónuszod most: {count}%.',
  'master.gate': 'Az MD Shopban a legjobb +10 ~ +13-as darabokat, a kiváló darabokat és a 2. szintű szárnyakat érmékért csak az veheti meg, aki már csinált 1-3 Master Resetet.',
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
