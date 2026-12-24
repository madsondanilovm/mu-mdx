import type en from './en';

export default {
  'master.saved': 'Накоплено Master Reset',
  'master.total': 'Всего сделано: {count}',
  'master.need': 'Нужны {resets} сбросов, уровень {level}, {zen} зен и отсутствие PK. Сбросы, уровень и очки вернутся к началу. Вещи, заклинания, класс и Master Level останутся.',
  'master.now': 'Ваши сбросы: {resets} из {max}',
  'master.do': 'Сделать Master Reset',
  'master.sure': 'Вы уверены? Пути назад нет.',
  'master.price': '1 Master Reset = 1 вещь на выбор с 1 свойством, 2 = 2 свойства, 3 = 3 свойства (максимум). Удача считается свойством.',
  'master.wings': 'Крылья 3 уровня стоят {count} Master Reset, до 3 свойств.',
  'master.item': 'Оружие, доспехи, щиты и крылья идут +15, кольца и кулоны +4.',
  'master.pick': 'Выберите вещь и её свойства',
  'master.luck': 'Удача',
  'master.claim': 'Обменять за {count}',
  'master.short': 'Не хватает Master Reset',
  'master.ok': 'Готово! Вещь в вашем инвентаре.',
  'master.bag': 'Инвентарь заполнен. Освободите место и попробуйте снова.',
  'master.failed': 'Не получилось. Проверьте условия, закройте другие окна и попробуйте снова.',
} satisfies Partial<Record<keyof typeof en, string>>;
