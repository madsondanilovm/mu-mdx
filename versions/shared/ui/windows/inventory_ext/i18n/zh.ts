import type en from './en';

export default {
  'inventoryExt.title': '扩展背包',
  'inventoryExt.locked': '已锁定：请使用背包扩展',
} satisfies Partial<Record<keyof typeof en, string>>;
