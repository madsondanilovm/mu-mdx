/** Russian text of the `vault` window. */

import type en from './en';

export default {
  'vault.depositJewels': 'Камни',
  'vault.depositJewelsHint': 'Переместить все камни из инвентаря в хранилище',

  'vault.title': 'Хранилище',
  'vault.unlocked': 'Открыто',
  'vault.locked': 'Заперто',
  'vault.fee': 'Плата',
  'vault.deposit': 'Положить Zen',
  'vault.withdraw': 'Забрать Zen',
  'vault.pin': 'PIN хранилища',
  'vault.more': 'Больше места',
  'vault.hint': 'Сундуков: {count} из 50. Открывайте где угодно: от /bau 1 до /bau {count}. Ещё один: Расширение сундука в MD Shop.',
} satisfies Partial<Record<keyof typeof en, string>>;
