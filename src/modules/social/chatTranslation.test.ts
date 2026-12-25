import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ChatLineType } from '../chat/chat';

vi.hoisted(() => {
  const g = globalThis as Record<string, unknown>;
  g.location ??= { href: 'http://localhost/', search: '', hostname: 'localhost', protocol: 'http:' };
});

// Skills first: they keep the app import cycle in order (versions/shared/skills/readme.md).
await import('@versions/shared/skills/skillVisuals');
const { Social } = await import('./social');
const { chatWords, readServiceAnswer, sameLanguage, translateMessage, translateOnDevice } = await import('./chatTranslation');

const answer = (translatedText: string, detectedLanguage = 'en-GB', responseStatus: number | string = 200) => ({ responseStatus, responseData: { translatedText, detectedLanguage } });

describe('chat translation', () => {
  beforeEach(() => vi.unstubAllGlobals());

  it('translates words only, not emoji codes', () => {
    expect(chatWords('hello :dk_love: friend')).toBe('hello friend');
    expect(chatWords(':dk_love: 123 !')).toBe('');
  });

  it('knows a language by its first part', () => {
    expect(sameLanguage('pt-BR', 'pt')).toBe(true);
    expect(sameLanguage('en', 'pt')).toBe(false);
  });

  it('reads the service: a line, the same language, its daily limit', () => {
    expect(readServiceAnswer(answer('n&#39;t'), 'x', 'pt')).toEqual({ from: 'en-GB', text: "n't" });
    expect(readServiceAnswer(answer('PLEASE SELECT TWO DISTINCT LANGUAGES', '', '403'), 'oi', 'pt')).toEqual({ from: 'pt', text: 'oi' });
    expect(readServiceAnswer(answer('MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY', '', 429), 'x', 'pt')).toBeNull();
  });

  it('uses the translator of the browser when it is ready', async () => {
    const browser = {
      LanguageDetector: { availability: async () => 'available' as const, create: async () => ({ detect: async () => [{ detectedLanguage: 'en', confidence: 0.9 }] }) },
      Translator: { availability: async () => 'available' as const, create: async () => ({ translate: async () => 'ola' }) },
    };
    expect(await translateOnDevice('hello', 'pt', browser)).toEqual({ from: 'en', text: 'ola' });
    expect(await translateOnDevice('hello', 'pt', {})).toBeNull();
  });

  it('writes the translation right under the message, once', async () => {
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify(answer('any one for party?', 'de-DE'))));
    Social.addChatLine('Hans', 'jemand fur gruppe?', ChatLineType.Chat);
    const { messageId } = Social.chatLines.at(-1)!;
    Social.addChatLine('Ana', 'oi', ChatLineType.Chat);
    expect(await translateMessage(messageId)).toBe('ok');
    expect(await translateMessage(messageId)).toBe('ok');
    const at = Social.chatLines.findIndex(line => line.messageId === messageId);
    expect(Social.chatLines[at + 1]).toMatchObject({ text: 'DE » any one for party?', translated: true, sender: 'Hans' });
    expect(Social.chatLines[at + 2]).toMatchObject({ sender: 'Ana', text: 'oi' });
  });

  it('says so when it could not', async () => {
    vi.stubGlobal('fetch', async () => new Response('', { status: 500 }));
    Social.addChatLine('Hans', 'guten morgen', ChatLineType.Chat);
    expect(await translateMessage(Social.chatLines.at(-1)!.messageId)).toBe('failed');
  });
});
