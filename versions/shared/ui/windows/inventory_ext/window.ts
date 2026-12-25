import { defineWindow } from '@/controllers/interface/windows';
import { InventoryExtension } from '.';

export default defineWindow({ id: 'inventory_ext', slot: 'hud', order: 85, component: InventoryExtension });
