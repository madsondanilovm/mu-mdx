/** tr text of `versions/shared/ui/windows/vault`. */

import type en from './en';

export default {
  'vault.depositJewels': 'Mücevherler',
  'vault.depositJewelsHint': 'Envanterdeki tüm mücevherleri depoya taşı',
  'vault.title': 'Depo',
  'vault.unlocked': 'Kilidi açık',
  'vault.locked': 'Kilitli',
  'vault.fee': 'Ücret',
  'vault.deposit': 'Zen yatır',
  'vault.withdraw': 'Zen çek',
  'vault.pin': 'Depo şifresi',
  'vault.more': 'Daha fazla yer',
  'vault.hint': '50 sandıktan {count}. Her yerden aç: /bau 1 ile /bau {count} arası. Bir tane daha: MD Shop\'ta Sandık Genişletmesi.',
} satisfies Partial<Record<keyof typeof en, string>>;
