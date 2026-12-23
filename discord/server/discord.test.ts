import { describe, expect, it, vi } from 'vitest';
import newsFile from '../news.json';
import { newsMessage, unannounced } from './news';
import { EVENTS, nextOpenings, openedBetween, readTimetable } from './schedule';
import { DOWN_AFTER, ServerWatch } from './watch';
import { dress, isWebhook } from './webhook';

const CASTLE = '95E68C14-AD87-4B3C-AF46-45B8F1C3BC2A';
const row = (config: unknown, IsActive = true) => ({ TypeId: CASTLE, IsActive, CustomConfiguration: JSON.stringify(config) });
const at = (clock: string) => Date.parse(`2026-12-22T${clock}Z`);

describe('the timetables', () => {
  it('reads OpenMU\'s configuration, plain or with references, and counts the start delay', () => {
    const plain = readTimetable(row({ PreStartMessageDelay: '00:00:03', Timetable: ['01:00:00', '23:30:00'] }));
    expect(plain?.times).toEqual([3603, 84603]);
    expect(readTimetable(row({ preStartMessageDelay: '00:00:03', timetable: { $id: '2', $values: ['01:00:00', '23:30:00'] } }))).toEqual(plain);
  });

  it('leaves out what is off, unknown or broken', () => {
    expect(readTimetable(row({ Timetable: ['01:00:00'] }, false))).toBeNull();
    expect(readTimetable({ ...row({ Timetable: ['01:00:00'] }), TypeId: '00000000-0000-0000-0000-000000000000' })).toBeNull();
    expect(readTimetable({ TypeId: CASTLE, IsActive: true, CustomConfiguration: '{' })).toBeNull();
  });

  it('says each opening once, over midnight too', () => {
    const tables = [readTimetable(row({ Timetable: ['00:00:00', '12:00:00'] }))!];
    expect(openedBetween(tables, at('11:59:50'), at('12:00:05'))).toHaveLength(1);
    expect(openedBetween(tables, at('12:00:05'), at('12:00:20'))).toHaveLength(0);
    expect(openedBetween(tables, at('23:59:50'), at('23:59:50') + 15_000)).toHaveLength(1);
    expect(nextOpenings(tables, at('12:00:00'))[0].at).toBe(at('12:00:00') + 12 * 3600_000);
  });
});

describe('the news', () => {
  const all = [{ id: 'c', title: 'C' }, { id: 'b', title: 'B' }, { id: 'a', title: 'A' }];
  it('announces what is new in order, and only the newest on a first run', () => {
    expect(unannounced(all, 'a').map(n => n.id)).toEqual(['b', 'c']);
    expect(unannounced(all, 'c')).toEqual([]);
    expect(unannounced(all, null).map(n => n.id)).toEqual(['c']);
  });

  it('fits Discord: unique ids, and no field over 1024 characters', () => {
    expect(new Set(newsFile.map(n => n.id)).size).toBe(newsFile.length);
    for (const n of newsFile) for (const f of newsMessage(n, 'https://x').embeds[0].fields ?? []) expect(f.value.length).toBeLessThanOrEqual(1024);
  });
});

describe('the server watch', () => {
  it('waits out a restart, then says down once and back once', () => {
    const watch = new ServerWatch();
    for (let i = 1; i < DOWN_AFTER; i++) expect(watch.look(false)).toBeNull();
    expect(watch.look(true)).toBeNull();
    const looks = Array.from({ length: DOWN_AFTER + 2 }, () => watch.look(false));
    expect(looks.filter(Boolean)).toEqual(['down']);
    expect(watch.look(true)).toBe('back');
  });
});

it('takes only Discord\'s own webhook addresses', () => {
  expect(isWebhook('https://discord.com/api/webhooks/123/abc-DEF_9')).toBe(true);
  expect(isWebhook('https://discord.com.evil.io/api/webhooks/123/abc')).toBe(false);
  expect(Object.keys(EVENTS).every(k => k === k.toLowerCase())).toBe(true);
});

it('gives a webhook its name and picture, and says when Discord refuses', async () => {
  const sent = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('{}')).mockResolvedValueOnce(new Response('', { status: 400 }));
  expect(await dress('https://discord.com/api/webhooks/1/a', new Uint8Array([255, 216]))).toBe(true);
  expect(sent.mock.calls[0][1]?.method).toBe('PATCH');
  expect(JSON.parse(String(sent.mock.calls[0][1]?.body))).toEqual({ name: 'MU MDx', avatar: 'data:image/jpeg;base64,/9g=' });
  expect(await dress('https://discord.com/api/webhooks/1/a', new Uint8Array())).toBe(false);
  sent.mockRestore();
});
