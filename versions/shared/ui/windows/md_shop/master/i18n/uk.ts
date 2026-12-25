import type en from './en';

export default {
  'master.saved': 'Накопичено Master Reset',
  'master.total': 'Усього зроблено: {count}',
  'master.need': 'Потрібні {resets} скидань, рівень {level}, {zen} зен і відсутність PK. Скидання, рівень і очки повернуться на початок. Речі, закляття, клас і Master Level залишаться.',
  'master.now': 'Ваші скидання: {resets} з {max}',
  'master.do': 'Зробити Master Reset',
  'master.sure': 'Ви впевнені? Вороття немає.',
  'master.price': '1 Master Reset = 1 річ на вибір з 1 властивістю, 2 = 2 властивості, 3 = 3 властивості (максимум). Удача рахується як властивість.',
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
