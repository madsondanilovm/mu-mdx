import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { MuWindows } from '@/controllers/interface/windowManager';
import { closeWelcome, KIT_POTIONS, KITS, STARTER_WINDOW, WELCOME_WINDOW, kitParts, receive, starter } from './starter';

describe('the starter kit', () => {
  beforeEach(() => { MuWindows.setOpen(STARTER_WINDOW, false); receive({ open: false, family: 0, result: '' }); });

  it('welcomes a new account, then shows its kit, and tells an old one nothing', () => {
    MuWindows.setOpen(WELCOME_WINDOW, false);
    receive({ open: false, family: 1, result: '' });
    expect(MuWindows.isOpen(WELCOME_WINDOW)).toBe(false);
    receive({ open: true, family: 1, result: '' });
    expect([WELCOME_WINDOW, STARTER_WINDOW].map(id => MuWindows.isOpen(id))).toEqual([true, false]);
    closeWelcome();
    expect([WELCOME_WINDOW, STARTER_WINDOW].map(id => MuWindows.isOpen(id))).toEqual([false, true]);
    expect(starter.family).toBe(1);
  });

  it('keeps what went wrong with a claim, and ignores what is not an answer', () => {
    receive({ open: true, family: 2, result: 'vault' });
    receive({ open: true, family: 99 });
    expect(starter).toMatchObject({ open: true, family: 2, result: 'vault', busy: false });
  });

  it('asks a shield option only of the classes whose kit has one', () => {
    expect(kitParts(1)).toEqual(['weapon', 'armor', 'shield', 'ring', 'pendant']);
    expect(kitParts(2)).toEqual(['weapon', 'armor', 'ring', 'pendant']);
  });

  // The server hands the kit over; the window must show the same pieces.
  it('shows the kits the server plugin gives', () => {
    const plugin = readFileSync('openmu/plugins/GameLogic/MdxStarter/StarterKitPlugIn.cs', 'utf8');
    const table = plugin.slice(plugin.indexOf('Kits ='), plugin.indexOf('ConditionalWeakTable<Player, Sem'));
    const kits = [...table.matchAll(/^ {8}\[(\(.*\))\],$/gm)].map(row =>
      [...row[1].matchAll(/\("(\w+)", (\d+), (\d+)\)|Set\(([\d, ]+)\)/g)].flatMap(m => {
        if (m[1]) return [[m[1], Number(m[2]), Number(m[3])]];
        const [num, ...groups] = m[4].split(',').map(Number);
        return groups.map(group => ['armor', group, num]);
      }));
    expect(kits).toEqual(KITS);
    const potions = /Potions = \[(.*)\];/.exec(plugin)![1];
    expect([...potions.matchAll(/"(\w+)", (\d+), (\d+)/g)].map(m => [m[1], Number(m[2]), Number(m[3])])).toEqual(KIT_POTIONS);
  });
});
