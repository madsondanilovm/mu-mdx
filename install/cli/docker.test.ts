import { expect, it, vi } from 'vitest';
import type { Config } from './config';
import { Stack } from './docker';
import type { Paths } from './paths';

it('restarts the proxy after everything is up, so it joins the network of the OpenMU that runs now', async () => {
  const stack = new Stack({} as Config, {} as Paths);
  const calls: string[] = [];
  vi.spyOn(stack, 'compose').mockImplementation(async args => {
    calls.push(args.slice(0, 2).join(' '));
    return { code: 0, out: '', err: '' };
  });
  await stack.upAndRejoin();
  expect(calls).toEqual(['up -d', 'restart proxy']);
});
