import type en from './en';

export default {
  'master.saved': 'Събрани Master Reset',
  'master.total': 'Направени общо: {count}',
  'master.need': 'Иска {resets} ресета, ниво {level}, {zen} зен и да нямаш PK. Ресетите, нивото и точките се връщат в началото. Предметите, магиите, класът и Master Level остават.',
  'master.now': 'Твоите ресети: {resets} от {max}',
  'master.do': 'Направи Master Reset',
  'master.sure': 'Сигурен ли си? Няма връщане назад.',
  'master.price': '1 Master Reset = 1 предмет по избор с 1 свойство, 2 = 2 свойства, 3 = 3 свойства (максимумът). Късметът се брои за свойство.',
  'master.wings': 'Крила ниво 3 струват {count} Master Reset, с до 3 свойства.',
  'master.item': 'Оръжията, броните, щитовете и крилата идват +15, пръстените и медальоните +4.',
  'master.pick': 'Избери предмет и свойствата му',
  'master.luck': 'Късмет',
  'master.claim': 'Размени за {count}',
  'master.short': 'Трябват ти още Master Reset',
  'master.ok': 'Готово! Предметът е в инвентара ти.',
  'master.bag': 'Инвентарът ти е пълен. Освободи място и опитай пак.',
  'master.failed': 'Не се получи. Провери изискванията, затвори другите прозорци и опитай пак.',
} satisfies Partial<Record<keyof typeof en, string>>;
