import { defineWindow } from '@/controllers/interface/windows';
import { Guide } from '.';
export default defineWindow({ id: 'md_guide', slot: 'hud', order: 190, component: Guide });
