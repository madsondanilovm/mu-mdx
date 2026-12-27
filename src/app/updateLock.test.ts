import { afterEach, expect, it, vi } from 'vitest';
import { Notices } from '../modules/chat/notices';
import { Session } from '../modules/session';
import { onUpdateNotice, updateLock } from './updateLock';

vi.mock('../modules/session', () => ({ Session: { disconnectFromGameServer: vi.fn(), disconnectFromConnectServer: vi.fn() } }));
vi.mock('../modules/session/sessionResume', () => ({ SessionResume: { forget: vi.fn() } }));
vi.mock('../modules/chat/notices', () => ({ Notices: { create: vi.fn() } }));

afterEach(() => { updateLock.since = 0; vi.restoreAllMocks(); });

it('tells of the update first, then locks and leaves the server', () => {
  const said = vi.spyOn(Notices, 'create').mockImplementation(() => {});
  const left = vi.spyOn(Session, 'disconnectFromGameServer').mockImplementation(() => {});
  expect(onUpdateNotice('000000000[MDX-UPDATE 60] Game update in 60 s')).toBe(true);
  expect(said.mock.calls[0][0]).toContain('60');
  expect(said.mock.calls[0][0]).not.toContain('MDX');
  expect(updateLock.since).toBe(0);
  expect(onUpdateNotice('[MDX-UPDATE 0] Game update')).toBe(true);
  expect(updateLock.since).toBeGreaterThan(0);
  expect(left).toHaveBeenCalledOnce();
});

it('leaves every other notice alone', () => {
  expect(onUpdateNotice('Update: [MDX-UPDATE 0]')).toBe(false);
  expect(updateLock.since).toBe(0);
});
