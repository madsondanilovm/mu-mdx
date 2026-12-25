import { defineItem } from '@/controllers/items';

// Ours: used from the bag, it opens 32 squares more (openmu/plugins/GameLogic/MdxVault/VaultPlugIns.cs).
export default defineItem({
  Group: 14,
  Index: 162,
  ItemSlot: -1,
  Skill: 0,
  X: 2,
  Y: 2,
  Serial: 1,
  Opt: 0,
  Drop: 0,
  ItemName: 'Inventory Expansion',
  szModelFolder: 'Item/',
  szModelName: 'giftbox_b.glb',
});
