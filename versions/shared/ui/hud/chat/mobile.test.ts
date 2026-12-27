import { describe, expect, it, vi } from 'vitest';
import type { ChatLine } from '@/modules/chat/chat';

vi.stubGlobal('location', { search: '', hostname: 'localhost', href: 'http://localhost/' });
const { wholeMessages } = await import('./mobile');

describe('the phone chat', () => {
  it('shows a message the log had cut into rows as one', () => {
    const row = (id: number, messageId: number, text: string, spaced = false) => ({ id, messageId, text, spaced }) as unknown as ChatLine;
    expect(wholeMessages([row(1, 1, 'a long'), row(2, 1, 'line', true), row(3, 2, 'hi')]).map(m => m.text)).toEqual(['a long line', 'hi']);
  });
});
