import type en from './en';

export default {
  'master.saved': 'Събрани Master Reset',
  'master.total': 'Направени общо: {count}',
  'master.need': 'Всеки 50 ресета струват 1 Master Reset. Следващият изисква общо {resets} ресета, ниво {level}, {zen} зен и без PK. Връщаш се на ниво 1, но ресетите, точките, предметите, магиите, класът и Master Level остават.',
  'master.now': 'Твоите ресети: {resets} от {max}',
  'master.do': 'Направи Master Reset',
  'master.sure': 'Сигурен ли си? Няма връщане назад.',
  'master.price': 'Всяка опция струва 1, 2 или 3 Master Reset според силата на предмета, най-много 3 опции. Късметът се брои за опция.',
  'master.power': 'Всеки направен Master Reset, похарчен или не, прави героя завинаги с 1% по-силен в щети, живот и щит, до 50%. Бонусът ви сега: {count}%.',
  'master.gate': 'В MD Shop най-добрите части +10 ~ +13, отличните части и крилата ниво 2 се продават за монети само на който вече е направил от 1 до 3 Master Reset.',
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
