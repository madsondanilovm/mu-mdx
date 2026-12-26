import type en from './en';

export default {
  'master.saved': 'Накоплено Master Reset',
  'master.total': 'Всего сделано: {count}',
  'master.need': 'Каждые 50 ресетов дают 1 Master Reset. Для следующего нужно всего {resets} ресетов, уровень {level}, {zen} зен и отсутствие PK. Вы вернётесь на уровень 1, но ресеты, очки, предметы, заклинания, класс и Master Level останутся.',
  'master.now': 'Ваши сбросы: {resets} из {max}',
  'master.do': 'Сделать Master Reset',
  'master.sure': 'Вы уверены? Пути назад нет.',
  'master.price': 'Каждая опция стоит 1, 2 или 3 Master Reset, смотря по силе предмета, не больше 3 опций. Удача считается опцией.',
  'master.power': 'Каждый сделанный Master Reset, потраченный или нет, навсегда делает персонажа на 1% сильнее по урону, жизни и щиту, до 50%. Ваш бонус сейчас: {count}%.',
  'master.gate': 'В MD Shop лучшие вещи +10 ~ +13, превосходные вещи и крылья 2 уровня продаются за монеты только тем, кто уже сделал от 1 до 3 Master Reset.',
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
