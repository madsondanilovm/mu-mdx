import { defineWindow } from '@/controllers/interface/windows';
import { HeroPlate } from '.';

export default defineWindow({ id: 'hero_plate', slot: 'hud', order: 72, component: HeroPlate });
