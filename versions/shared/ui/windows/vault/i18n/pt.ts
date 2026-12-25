/** Portuguese text of the `vault` window. */

import type en from './en';

export default {
  'vault.depositJewels': 'Joias',
  'vault.depositJewelsHint': 'Mover todas as joias do inventário para o baú',

  'vault.title': 'Baú',
  'vault.unlocked': 'Destrancado',
  'vault.locked': 'Trancado',
  'vault.fee': 'Taxa',
  'vault.deposit': 'Guardar Zen',
  'vault.withdraw': 'Retirar Zen',
  'vault.pin': 'PIN do baú',
  'vault.more': 'Mais espaço',
  'vault.hint': '{count} de 50 baús. Abra de qualquer lugar com /bau 1 até /bau {count}. Quer mais um? Expansão de Baú, no MD Shop.',
} satisfies Partial<Record<keyof typeof en, string>>;
