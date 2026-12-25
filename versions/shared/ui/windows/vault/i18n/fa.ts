/** fa text of `versions/shared/ui/windows/vault`. */

import type en from './en';

export default {
  'vault.depositJewels': 'جواهرها',
  'vault.depositJewelsHint': 'انتقال همه جواهرها از کوله‌پشتی به انبار',
  'vault.title': 'انبار',
  'vault.unlocked': 'باز',
  'vault.locked': 'قفل',
  'vault.fee': 'هزینه',
  'vault.deposit': 'سپردن Zen',
  'vault.withdraw': 'برداشت Zen',
  'vault.pin': 'رمز انبار',
  'vault.more': 'جای بیشتر',
  'vault.hint': '{count} از 50 صندوق. از هر جا باز کنید: /bau 1 تا /bau {count}. یکی دیگر: گسترش صندوق در MD Shop.',
} satisfies Partial<Record<keyof typeof en, string>>;
