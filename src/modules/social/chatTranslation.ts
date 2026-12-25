import { reaction, runInAction } from 'mobx';
import { GameOptions } from '@/controllers/settings';
import { i18n } from '@/i18n';
import { ChatLineType, joinCopiedRows, type ChatLine } from '../chat/chat';
import { scanItemLinks } from '../chat/chatItemLinks';
import { Hero } from '../hero';
import { Social } from './social';

/**
 * What another player wrote, in the reader's language (ours). The browser's own translator does it on the
 * device where there is one (Chrome's `Translator` and `LanguageDetector`); else MyMemory, asked by each
 * player's browser, whose free use is counted per address.
 */

export type Translated = { from: string; text: string };
export type TranslateResult = 'ok' | 'same' | 'failed';

type Availability = 'unavailable' | 'downloadable' | 'downloading' | 'available';
type Pair = { sourceLanguage: string; targetLanguage: string };
type OnDevice = {
  LanguageDetector?: {
    availability(): Promise<Availability>;
    create(): Promise<{ detect(text: string): Promise<{ detectedLanguage: string; confidence: number }[]> }>;
  };
  Translator?: {
    availability(pair: Pair): Promise<Availability>;
    create(pair: Pair): Promise<{ translate(text: string): Promise<string> }>;
  };
};

const SERVICE = 'https://api.mymemory.translated.net/get';
const TIMEOUT_MS = 8000;
const SURE = 0.5;
/** The game's codes the service writes another way. */
const SERVICE_CODES: Record<string, string> = { pt: 'pt-BR', zh: 'zh-CN', 'zh-Hant': 'zh-TW', 'sr-Latn': 'sr-Latn-RS', fil: 'tl-PH' };
const AUTO_TYPES = new Set([ChatLineType.All, ChatLineType.Chat, ChatLineType.Party, ChatLineType.Guild, ChatLineType.Union, ChatLineType.Gens, ChatLineType.GM]);

const base = (code: string): string => code.toLowerCase().split('-')[0].replace(/^tl$/, 'fil');
export const sameLanguage = (a: string, b: string): boolean => base(a) === base(b);

/** The words of a message: no emoji codes, no item links; empty when nothing is left to translate. */
export function chatWords(text: string): string {
  let words = text;
  for (const link of scanItemLinks(text).reverse()) words = words.slice(0, link.start) + words.slice(link.end);
  words = words.replace(/:[a-z0-9_]+:/gi, ' ').replace(/\s+/g, ' ').trim();
  return /\p{L}{2}/u.test(words) ? words : '';
}

/** On the device; null when it cannot (no such browser, not sure of the language, its files not there yet). */
export async function translateOnDevice(text: string, to: string, browser: OnDevice = globalThis as OnDevice): Promise<Translated | null> {
  const { LanguageDetector, Translator } = browser;
  if (!LanguageDetector || !Translator) return null;
  if ((await LanguageDetector.availability()) !== 'available') {
    // Fetched for the next time; the browser only allows it after a click or a key.
    void LanguageDetector.create().catch(() => undefined);
    return null;
  }
  const [best] = await (await LanguageDetector.create()).detect(text);
  if (!best || best.confidence < SURE) return null;
  const from = best.detectedLanguage;
  if (sameLanguage(from, to)) return { from, text };
  const pair = { sourceLanguage: from, targetLanguage: to };
  const state = await Translator.availability(pair);
  if (state === 'unavailable') return null;
  const translator = Translator.create(pair);
  if (state !== 'available') {
    void translator.catch(() => undefined);
    return null;
  }
  return { from, text: await (await translator).translate(text) };
}

const ENTITIES: Record<string, string> = { '&#39;': "'", '&quot;': '"', '&lt;': '<', '&gt;': '>', '&amp;': '&' };

/** MyMemory's answer; null when it is an error or its daily limit. */
export function readServiceAnswer(answer: unknown, text: string, to: string): Translated | null {
  const { responseStatus, responseData } = (answer ?? {}) as { responseStatus?: number | string; responseData?: { translatedText?: string | null; detectedLanguage?: string | null } };
  const line = responseData?.translatedText;
  if (typeof line !== 'string' || !line) return null;
  if (/DISTINCT LANGUAGES/i.test(line)) return { from: to, text };
  if (Number(responseStatus) !== 200 || /^MYMEMORY WARNING/i.test(line)) return null;
  return { from: responseData?.detectedLanguage || '', text: line.replace(/&(?:#39|quot|lt|gt|amp);/g, entity => ENTITIES[entity]) };
}

async function translateOnline(text: string, to: string): Promise<Translated | null> {
  const query = new URLSearchParams({ q: text, langpair: `Autodetect|${SERVICE_CODES[to] ?? to}` });
  const response = await fetch(`${SERVICE}?${query}`, { signal: AbortSignal.timeout(TIMEOUT_MS), credentials: 'omit', referrerPolicy: 'no-referrer' });
  return response.ok ? readServiceAnswer(await response.json(), text, to) : null;
}

/** Lines already asked about: the same greeting is sent all day long. */
const known = new Map<string, Promise<Translated | null>>();
const KNOWN_MAX = 500;

function translate(text: string, to: string): Promise<Translated | null> {
  const key = `${to}:${text}`;
  let answer = known.get(key);
  if (!answer) {
    answer = translateOnDevice(text, to).catch(() => null).then(found => found ?? translateOnline(text, to)).catch(() => null);
    known.set(key, answer);
    if (known.size > KNOWN_MAX) known.delete(known.keys().next().value!);
    void answer.then(found => { if (!found) known.delete(key); });
  }
  return answer;
}

/** The messages whose translation is on screen or on its way. */
const asked = new Set<number>();

/** Writes the translation under message `messageId`. */
export async function translateMessage(messageId: number): Promise<TranslateResult> {
  if (asked.has(messageId)) return 'ok';
  const words = chatWords(joinCopiedRows(Social.chatLines.filter(line => line.messageId === messageId)));
  if (!words) return 'same';
  asked.add(messageId);
  const to = i18n.language;
  const found = await translate(words, to);
  if (!found) {
    asked.delete(messageId);
    return 'failed';
  }
  if (sameLanguage(found.from, to) || found.text.trim().toLowerCase() === words.toLowerCase()) return 'same';
  runInAction(() => Social.addTranslation(messageId, `${found.from ? `${base(found.from).toUpperCase()} ` : ''}» ${found.text}`));
  return 'ok';
}

export const canTranslate = (line: ChatLine): boolean => !!line.sender && !line.translated && line.sender !== Hero.name;

/** The automatic half (`chatTranslate`): each new line of another player, whispers left out. */
export function installChatTranslation(): void {
  let last = 0;
  reaction(() => Social.chatLines, lines => {
    const fresh = lines.filter(line => line.messageId > last && !line.continued && !line.translated);
    for (const line of fresh) {
      last = Math.max(last, line.messageId);
      if (GameOptions.chatTranslate && canTranslate(line) && AUTO_TYPES.has(line.type)) void translateMessage(line.messageId);
    }
  });
}
