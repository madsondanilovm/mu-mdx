import type en from './en';

export default {
  'master.saved': 'Naipong Master Reset',
  'master.total': 'Kabuuang nagawa: {count}',
  'master.need': 'Kailangan ng {resets} reset, level {level}, {zen} zen at walang PK. Babalik sa simula ang reset, level at puntos mo. Mananatili ang mga gamit, mahika, klase at Master Level.',
  'master.now': 'Mga reset mo: {resets} sa {max}',
  'master.do': 'Gawin ang Master Reset',
  'master.sure': 'Sigurado ka ba? Hindi na ito mababawi.',
  'master.price': '1 Master Reset = 1 gamit na pili mo na may 1 option, 2 = 2 option, 3 = 3 option (pinakamarami). Binibilang na option ang Luck.',
  'master.wings': 'Ang level 3 na pakpak ay {count} Master Reset, hanggang 3 option.',
  'master.item': 'Dumarating na +15 ang sandata, baluti, kalasag at pakpak; +4 ang singsing at kuwintas.',
  'master.pick': 'Pumili ng gamit at mga option nito',
  'master.luck': 'Luck',
  'master.claim': 'Ipalit sa {count}',
  'master.short': 'Kulang ang Master Reset mo',
  'master.ok': 'Tapos na! Nasa inventory mo na ang gamit.',
  'master.bag': 'Puno ang inventory mo. Magbakante at subukan muli.',
  'master.failed': 'Hindi gumana. Tingnan ang mga kailangan, isara ang ibang window at subukan muli.',
} satisfies Partial<Record<keyof typeof en, string>>;
