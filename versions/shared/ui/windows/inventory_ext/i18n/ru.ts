import type en from './en';

export default {
  'inventoryExt.title': 'Расширенный инвентарь',
  'inventoryExt.locked': 'Закрыто: используйте Расширение инвентаря',
} satisfies Partial<Record<keyof typeof en, string>>;
