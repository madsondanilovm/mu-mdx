/** ar text of `versions/shared/ui/windows/vault`. */

import type en from './en';

export default {
  'vault.depositJewels': 'الجواهر',
  'vault.depositJewelsHint': 'نقل كل الجواهر من الحقيبة إلى الخزنة',
  'vault.title': 'الخزنة',
  'vault.unlocked': 'مفتوحة',
  'vault.locked': 'مقفلة',
  'vault.fee': 'الرسوم',
  'vault.deposit': 'إيداع Zen',
  'vault.withdraw': 'سحب Zen',
  'vault.pin': 'رمز الخزنة',
  'vault.more': 'مساحة إضافية',
  'vault.hint': '{count} من 50 خزنة. افتحها من أي مكان: من /bau 1 إلى /bau {count}. خزنة أخرى: توسعة الخزنة في MD Shop.',
} satisfies Partial<Record<keyof typeof en, string>>;
