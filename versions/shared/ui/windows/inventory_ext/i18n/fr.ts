import type en from './en';

export default {
  'inventoryExt.title': 'Inventaire étendu',
  'inventoryExt.locked': 'Verrouillé : utilisez une Extension d\'inventaire',
} satisfies Partial<Record<keyof typeof en, string>>;
