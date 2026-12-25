/** German text of the `vault` window. */

import type en from './en';

export default {
  'vault.depositJewels': 'Juwelen',
  'vault.depositJewelsHint': 'Alle Juwelen aus dem Inventar ins Lager legen',

  'vault.title': 'Lager',
  'vault.unlocked': 'Entsperrt',
  'vault.locked': 'Gesperrt',
  'vault.fee': 'Gebühr',
  'vault.deposit': 'Zen einlagern',
  'vault.withdraw': 'Zen abheben',
  'vault.pin': 'Lager-PIN',
  'vault.more': 'Mehr Platz',
  'vault.hint': '{count} von 50 Truhen. Öffne sie überall mit /bau 1 bis /bau {count}. Noch eine: die Truhenerweiterung im MD Shop.',
} satisfies Partial<Record<keyof typeof en, string>>;
