/** fil text of `versions/shared/ui/windows/vault`. */

import type en from './en';

export default {
  'vault.depositJewels': 'Mga hiyas',
  'vault.depositJewelsHint': 'Ilipat ang bawat hiyas mula sa imbentaryo papunta sa bodega',
  'vault.title': 'Bodega',
  'vault.unlocked': 'Bukas',
  'vault.locked': 'Naka-lock',
  'vault.fee': 'Bayad',
  'vault.deposit': 'Itago ang Zen',
  'vault.withdraw': 'Kunin ang Zen',
  'vault.pin': 'PIN ng bodega',
  'vault.more': 'Dagdag na espasyo',
  'vault.hint': '{count} sa 50 baul. Buksan kahit saan: /bau 1 hanggang /bau {count}. Isa pa: Vault Expansion, sa MD Shop.',
} satisfies Partial<Record<keyof typeof en, string>>;
