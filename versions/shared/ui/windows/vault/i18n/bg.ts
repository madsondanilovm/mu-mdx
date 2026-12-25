/** Bulgarian text of the `vault` window. */

import type en from './en';

export default {
  'vault.depositJewels': 'Камъни',
  'vault.depositJewelsHint': 'Премести всички камъни от инвентара в склада',

  'vault.title': 'Трезор',
  'vault.unlocked': 'Отключен',
  'vault.locked': 'Заключен',
  'vault.fee': 'Такса',
  'vault.deposit': 'Внеси Zen',
  'vault.withdraw': 'Изтегли Zen',
  'vault.pin': 'ПИН на трезора',
  'vault.more': 'Повече място',
  'vault.hint': '{count} от 50 сандъка. Отваряй ги навсякъде: от /bau 1 до /bau {count}. Още един: Разширение за сандък в MD Shop.',
} satisfies Partial<Record<keyof typeof en, string>>;
