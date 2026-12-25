import { defineWindow } from '@/controllers/interface/windows';
import { WelcomeWindow } from '.';
export default defineWindow({ id: 'md_welcome', slot: 'hud', order: 199, component: WelcomeWindow });
