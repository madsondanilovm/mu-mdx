import type en from './en';

export default {
  'master.saved': 'Naipong Master Reset',
  'master.total': 'Kabuuang nagawa: {count}',
  'master.need': 'Bawat 50 reset ay katumbas ng 1 Master Reset. Ang susunod mo ay nangangailangan ng {resets} reset sa kabuuan, level {level}, {zen} zen at walang PK. Babalik ka sa level 1, pero mananatili ang iyong mga reset, puntos, item, spell, class at Master Level.',
  'master.now': 'Mga reset mo: {resets} sa {max}',
  'master.do': 'Gawin ang Master Reset',
  'master.sure': 'Sigurado ka ba? Hindi na ito mababawi.',
  'master.price': 'Bawat option ay 1, 2 o 3 Master Reset, ayon sa lakas ng item, hanggang 3 option. Bilang na option ang luck.',
  'master.power': 'Bawat Master Reset na nagawa, nagastos man o hindi, ay nagpapalakas sa karakter nang 1% habambuhay sa damage, buhay at shield, hanggang 50%. Bonus mo ngayon: {count}%.',
  'master.gate': 'Sa MD Shop, ang pinakamagagandang +10 ~ +13, ang mga excellent at ang level 2 na pakpak ay ibinebenta sa coins sa nakagawa na ng 1 hanggang 3 Master Reset lamang.',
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
