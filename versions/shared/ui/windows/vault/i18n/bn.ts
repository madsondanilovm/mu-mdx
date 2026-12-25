/** bn text of `versions/shared/ui/windows/vault`. */

import type en from './en';

export default {
  'vault.depositJewels': 'রত্ন',
  'vault.depositJewelsHint': 'ইনভেন্টরির সব রত্ন ভান্ডারে সরান',
  'vault.title': 'ভান্ডার',
  'vault.unlocked': 'খোলা',
  'vault.locked': 'তালাবদ্ধ',
  'vault.fee': 'ফি',
  'vault.deposit': 'Zen জমা দিন',
  'vault.withdraw': 'Zen তুলুন',
  'vault.pin': 'ভান্ডারের PIN',
  'vault.more': 'আরও জায়গা',
  'vault.hint': '৫০টির মধ্যে {count}টি ভল্ট। যেকোনো জায়গা থেকে খুলুন: /bau 1 থেকে /bau {count}। আরও একটি: MD Shop-এ ভল্ট সম্প্রসারণ।',
} satisfies Partial<Record<keyof typeof en, string>>;
