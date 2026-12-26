import type en from './en';

export default {
  'master.saved': 'Накопичено Master Reset',
  'master.total': 'Усього зроблено: {count}',
  'master.need': 'Кожні 50 ресетів дають 1 Master Reset. Для наступного потрібно всього {resets} ресетів, рівень {level}, {zen} зен і без PK. Ви повернетеся на рівень 1, але ресети, очки, предмети, закляття, клас і Master Level залишаться.',
  'master.now': 'Ваші скидання: {resets} з {max}',
  'master.do': 'Зробити Master Reset',
  'master.sure': 'Ви впевнені? Вороття немає.',
  'master.price': 'Кожна опція коштує 1, 2 або 3 Master Reset, залежно від сили предмета, не більше 3 опцій. Удача вважається опцією.',
  'master.power': 'Кожен зроблений Master Reset, витрачений чи ні, назавжди робить персонажа на 1% сильнішим у шкоді, житті й щиті, до 50%. Ваш бонус зараз: {count}%.',
  'master.gate': 'У MD Shop найкращі речі +10 ~ +13, чудові речі й крила 2 рівня продаються за монети лише тим, хто вже зробив від 1 до 3 Master Reset.',
  'master.wings': 'Крила 3 рівня коштують {count} Master Reset, до 3 властивостей.',
  'master.item': 'Зброя, обладунки, щити й крила йдуть +15, персні та кулони +4.',
  'master.pick': 'Виберіть річ і її властивості',
  'master.luck': 'Удача',
  'master.claim': 'Обміняти за {count}',
  'master.short': 'Бракує Master Reset',
  'master.ok': 'Готово! Річ у вашому інвентарі.',
  'master.bag': 'Інвентар заповнений. Звільніть місце й спробуйте знову.',
  'master.failed': 'Не вийшло. Перевірте умови, закрийте інші вікна й спробуйте знову.',
} satisfies Partial<Record<keyof typeof en, string>>;
