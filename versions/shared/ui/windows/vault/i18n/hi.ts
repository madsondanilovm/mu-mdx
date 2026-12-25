/** hi text of `versions/shared/ui/windows/vault`. */

import type en from './en';

export default {
  'vault.depositJewels': 'रत्न',
  'vault.depositJewelsHint': 'इन्वेंटरी के सारे रत्न तिजोरी में डालें',
  'vault.title': 'तिजोरी',
  'vault.unlocked': 'खुली',
  'vault.locked': 'बंद',
  'vault.fee': 'शुल्क',
  'vault.deposit': 'Zen जमा करें',
  'vault.withdraw': 'Zen निकालें',
  'vault.pin': 'तिजोरी PIN',
  'vault.more': 'और जगह',
  'vault.hint': '50 में से {count} तिजोरियाँ। कहीं से भी खोलें: /bau 1 से /bau {count}। एक और: MD Shop में तिजोरी विस्तार।',
} satisfies Partial<Record<keyof typeof en, string>>;
