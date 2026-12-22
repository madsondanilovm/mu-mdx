import { defineWindow } from '@/controllers/interface/windows';
import { MdShopWindow } from '.';

export default defineWindow({ id: 'md_shop', slot: 'hud', order: 195, component: MdShopWindow });
