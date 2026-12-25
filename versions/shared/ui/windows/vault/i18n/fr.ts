/** French text of the `vault` window. */

import type en from './en';

export default {
  'vault.depositJewels': 'Joyaux',
  'vault.depositJewelsHint': 'Envoyer tous les joyaux de l’inventaire au coffre',

  'vault.title': 'Coffre',
  'vault.unlocked': 'Déverrouillé',
  'vault.locked': 'Verrouillé',
  'vault.fee': 'Frais',
  'vault.deposit': 'Déposer du Zen',
  'vault.withdraw': 'Retirer du Zen',
  'vault.pin': 'Code du coffre',
  'vault.more': 'Plus de place',
  'vault.hint': '{count} coffres sur 50. Ouvrez-les partout avec /bau 1 à /bau {count}. Un de plus : l\'Extension de coffre, au MD Shop.',
} satisfies Partial<Record<keyof typeof en, string>>;
