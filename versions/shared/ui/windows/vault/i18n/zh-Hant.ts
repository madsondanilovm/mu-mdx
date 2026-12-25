/** zh-Hant text of `versions/shared/ui/windows/vault`. */

import type en from './en';

export default {
  'vault.depositJewels': '寶石',
  'vault.depositJewelsHint': '把背包裡的所有寶石移入倉庫',
  'vault.title': '倉庫',
  'vault.unlocked': '已解鎖',
  'vault.locked': '已鎖定',
  'vault.fee': '費用',
  'vault.deposit': '存入金幣',
  'vault.withdraw': '取出金幣',
  'vault.pin': '倉庫密碼',
  'vault.more': '更多空間',
  'vault.hint': '倉庫 {count}/50。在任何地方用 /bau 1 到 /bau {count} 開啟。想再要一個：MD Shop 的倉庫擴充。',
} satisfies Partial<Record<keyof typeof en, string>>;
