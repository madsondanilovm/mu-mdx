/** hu text of `versions/shared/ui/windows/vault`. */

import type en from './en';

export default {
  'vault.depositJewels': 'Ékkövek',
  'vault.depositJewelsHint': 'Minden ékkő áthelyezése a leltárból a raktárba',
  'vault.title': 'Raktár',
  'vault.unlocked': 'Feloldva',
  'vault.locked': 'Zárolva',
  'vault.fee': 'Díj',
  'vault.deposit': 'Zen berakása',
  'vault.withdraw': 'Zen kivétele',
  'vault.pin': 'Raktár-PIN',
  'vault.more': 'Több hely',
  'vault.hint': '{count} láda az 50-ből. Bárhol megnyithatod: /bau 1 – /bau {count}. Még egy: Ládabővítés az MD Shopban.',
} satisfies Partial<Record<keyof typeof en, string>>;
