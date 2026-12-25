import type en from './en';

export default {
  'inventoryExt.title': 'Erweitertes Inventar',
  'inventoryExt.locked': 'Gesperrt: Benutze eine Inventarerweiterung',
} satisfies Partial<Record<keyof typeof en, string>>;
