/** ur text of `versions/shared/ui/windows/vault`. */

import type en from './en';

export default {
  'vault.depositJewels': 'جواہر',
  'vault.depositJewelsHint': 'سامان کے تمام جواہر تجوری میں منتقل کریں',
  'vault.title': 'تجوری',
  'vault.unlocked': 'کھلی',
  'vault.locked': 'مقفل',
  'vault.fee': 'فیس',
  'vault.deposit': 'Zen جمع کریں',
  'vault.withdraw': 'Zen نکالیں',
  'vault.pin': 'تجوری PIN',
  'vault.more': 'مزید جگہ',
  'vault.hint': '50 میں سے {count} تجوریاں۔ کہیں سے بھی کھولیں: /bau 1 سے /bau {count}۔ ایک اور: MD Shop میں تجوری کی توسیع۔',
} satisfies Partial<Record<keyof typeof en, string>>;
