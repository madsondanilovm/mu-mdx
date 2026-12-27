import { ARENA_WINDOW } from '@/modules/mdx_arena';
import { defineWindow } from '@/controllers/interface/windows';
import { ArenaWindow } from '.';
export default defineWindow({ id: ARENA_WINDOW, slot: 'hud', order: 197, component: ArenaWindow, module: 'mdx_arena' });
