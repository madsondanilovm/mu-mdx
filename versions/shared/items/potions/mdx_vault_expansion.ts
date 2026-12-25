import { defineItem } from '@/controllers/items';

// Ours: used from the bag, it gives the account one vault more (openmu/plugins/GameLogic/MdxVault/VaultPlugIns.cs).
export default defineItem({
  Group: 14,
  Index: 163,
  ItemSlot: -1,
  Skill: 0,
  X: 2,
  Y: 2,
  Serial: 1,
  Opt: 0,
  Drop: 0,
  ItemName: 'Vault Expansion',
  szModelFolder: 'Item/',
  szModelName: 'requitalbox_wood.glb',
});
