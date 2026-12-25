/** uk text of `versions/shared/ui/windows/vault`. */

import type en from './en';

export default {
  'vault.depositJewels': 'Самоцвіти',
  'vault.depositJewelsHint': 'Перемістити всі самоцвіти з інвентарю до сховища',
  'vault.title': 'Сховище',
  'vault.unlocked': 'Відімкнено',
  'vault.locked': 'Замкнено',
  'vault.fee': 'Плата',
  'vault.deposit': 'Покласти Zen',
  'vault.withdraw': 'Забрати Zen',
  'vault.pin': 'PIN сховища',
  'vault.more': 'Більше місця',
  'vault.hint': 'Скринь: {count} з 50. Відкривайте будь-де: від /bau 1 до /bau {count}. Ще одна: Розширення скрині в MD Shop.',
} satisfies Partial<Record<keyof typeof en, string>>;
