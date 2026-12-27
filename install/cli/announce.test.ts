import { expect, test } from 'bun:test';
import { announceUpdate, markReady, playersIn } from './announce';
import type { Stack } from './docker';

const stack = (players: number, calls: string[]) => ({
  exec: async (service: string, cmd: string[]) => {
    calls.push(`${service} ${decodeURIComponent(cmd.join(' '))}`);
    return { code: /send\/[6-9]/.test(cmd.join(' ')) ? 1 : 0, out: `{"state":"Online","players":${players}}`, err: '' };
  },
}) as unknown as Stack;

test('counts who plays', () => {
  expect(playersIn('{"state":"Online","players":3,"playersList":[]}')).toBe(3);
  expect(playersIn('')).toBe(0);
});

test('warns every server, takes the ready mark away and only then locks', async () => {
  const calls: string[] = [];
  await announceUpdate(stack(2, calls), 0.01);
  const warned = calls.findIndex(c => c.includes('[MDX-UPDATE 0.01]')), gone = calls.findIndex(c => c.includes('rm -f')), locked = calls.findIndex(c => c.includes('[MDX-UPDATE 0]'));
  expect(warned).toBeGreaterThan(-1);
  expect(gone).toBeGreaterThan(warned);
  expect(locked).toBeGreaterThan(gone);
  expect(calls.filter(c => c.includes('[MDX-UPDATE 0]')).length).toBe(7);
});

test('marks the page ready once the game answers', async () => {
  const calls: string[] = [];
  await markReady(stack(0, calls));
  expect(calls.at(-1)).toContain('ready.json');
});
