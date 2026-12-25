/** cs text of `versions/shared/ui/windows/vault`. */

import type en from './en';

export default {
  'vault.depositJewels': 'Klenoty',
  'vault.depositJewelsHint': 'Přesunout všechny klenoty z inventáře do skladu',
  'vault.title': 'Sklad',
  'vault.unlocked': 'Odemčeno',
  'vault.locked': 'Zamčeno',
  'vault.fee': 'Poplatek',
  'vault.deposit': 'Uložit Zen',
  'vault.withdraw': 'Vybrat Zen',
  'vault.pin': 'PIN skladu',
  'vault.more': 'Více místa',
  'vault.hint': '{count} z 50 truhel. Otevřeš je kdekoli: /bau 1 až /bau {count}. Ještě jedna: Rozšíření truhly v MD Shopu.',
} satisfies Partial<Record<keyof typeof en, string>>;
