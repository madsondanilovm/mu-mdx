/** sr-Latn text of `versions/shared/ui/windows/vault`. */

import type en from './en';

export default {
  'vault.depositJewels': 'Dragulji',
  'vault.depositJewelsHint': 'Premesti sve dragulje iz inventara u skladište',
  'vault.title': 'Skladište',
  'vault.unlocked': 'Otključano',
  'vault.locked': 'Zaključano',
  'vault.fee': 'Naknada',
  'vault.deposit': 'Ostavi Zen',
  'vault.withdraw': 'Uzmi Zen',
  'vault.pin': 'PIN skladišta',
  'vault.more': 'Više mesta',
  'vault.hint': '{count} od 50 sanduka. Otvori ih bilo gde: /bau 1 do /bau {count}. Još jedan: Proširenje sanduka u MD Shopu.',
} satisfies Partial<Record<keyof typeof en, string>>;
