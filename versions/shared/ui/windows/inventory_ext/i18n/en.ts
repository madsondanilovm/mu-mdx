/** English text of the `inventory_ext` window. See src/i18n/readme.md. */

const en = {
  'inventoryExt.title': 'Expanded inventory',
  'inventoryExt.locked': 'Locked: use an Inventory Expansion',
};

export default en;

declare module '@/i18n' {
  interface TextOwners {
    'versions/shared/ui/windows/inventory_ext': typeof en;
  }
}
