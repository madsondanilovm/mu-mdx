/** Italian text of the `vault` window. */

import type en from './en';

export default {
  'vault.depositJewels': 'Gioielli',
  'vault.depositJewelsHint': 'Sposta tutti i gioielli dall’inventario al deposito',

  'vault.title': 'Deposito',
  'vault.unlocked': 'Sbloccato',
  'vault.locked': 'Bloccato',
  'vault.fee': 'Tassa',
  'vault.deposit': 'Deposita Zen',
  'vault.withdraw': 'Preleva Zen',
  'vault.pin': 'PIN del deposito',
  'vault.more': 'Più spazio',
  'vault.hint': '{count} bauli su 50. Aprili ovunque con da /bau 1 a /bau {count}. Un altro: l\'Espansione del baule, nel MD Shop.',
} satisfies Partial<Record<keyof typeof en, string>>;
