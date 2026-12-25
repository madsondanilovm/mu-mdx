/** eu text of `versions/shared/ui/windows/vault`. */

import type en from './en';

export default {
  'vault.depositJewels': 'Harribitxiak',
  'vault.depositJewelsHint': 'Eraman inbentarioko harribitxi guztiak biltegira',
  'vault.title': 'Biltegia',
  'vault.unlocked': 'Desblokeatuta',
  'vault.locked': 'Blokeatuta',
  'vault.fee': 'Kuota',
  'vault.deposit': 'Gorde Zen',
  'vault.withdraw': 'Atera Zen',
  'vault.pin': 'Biltegiaren PINa',
  'vault.more': 'Leku gehiago',
  'vault.hint': '50 kutxatik {count}. Ireki edonondik: /bau 1etik /bau {count}ra. Beste bat: Kutxaren hedapena, MD Shop-en.',
} satisfies Partial<Record<keyof typeof en, string>>;
