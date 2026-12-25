/** ca text of `versions/shared/ui/windows/vault`. */

import type en from './en';

export default {
  'vault.depositJewels': 'Joies',
  'vault.depositJewelsHint': 'Mou totes les joies de l\'inventari al magatzem',
  'vault.title': 'Magatzem',
  'vault.unlocked': 'Desbloquejat',
  'vault.locked': 'Bloquejat',
  'vault.fee': 'Tarifa',
  'vault.deposit': 'Desa Zen',
  'vault.withdraw': 'Retira Zen',
  'vault.pin': 'PIN del magatzem',
  'vault.more': 'Més espai',
  'vault.hint': '{count} de 50 baguls. Obre\'ls des de qualsevol lloc amb /bau 1 fins a /bau {count}. Un més: l\'Expansió de bagul, a l\'MD Shop.',
} satisfies Partial<Record<keyof typeof en, string>>;
