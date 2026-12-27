/** Bulgarian text of the app shell (`src/app`). */

import type en from './en';

export default {
  'notify.wsError': 'Грешка във връзката WebSocket',
  'notify.connectionLost': 'Връзката със сървъра се разпадна',
  'notify.serverListLost': 'Връзката със списъка със сървъри се разпадна',
  'notify.helperStarted': 'MU Helper е пуснат',
  'notify.helperStopped': 'MU Helper е спрян',
  'notify.helperSafeZone': 'MU Helper не може да стартира в безопасна зона',
  'notify.helperCost': 'MU Helper изразходва {total} Zen',
  'notify.zenCap': 'Не можеш да носиш повече от 2 000 000 000 Zen',
  'notify.cannotSell': 'Този предмет не може да се продаде',
  'notify.merchantRefuses': 'Търговецът не иска този предмет',
  'notify.learnedSkill': 'Научи {name}',
  'notify.storageOpen': 'Не можеш да използваш предмети при отворен трезор',
  'notify.upgradeNeedsServer': 'Подобряването има нужда от сървър',
  'notify.noAnswerRestored': 'Сървърът не отговори - предметът е върнат',
  'notify.cannotBuy': 'Не можеш да купиш този предмет',
  'notify.updateAvailable': 'Има нова версия: страницата ще се презареди, когато се върнете към списъка със сървъри.',
  'update.title': 'Връзката е прекъсната за обновяване на играта',
  'update.needed': 'Необходимо е обновяване',
  'update.text': 'Новата версия е готова. Натисни, за да обновиш и да се върнеш в играта.',
  'update.waiting': 'Обновяването се инсталира. Отнема около две минути, а бутонът светва, когато е готово.',
  'update.button': 'Обнови играта',
  'update.soon': 'Обновяване на играта след {seconds} секунди. Връзката ще бъде прекъсната; героят ти е запазен.',
} satisfies Partial<Record<keyof typeof en, string>>;
