/** German text of the `chat` HUD element. */

import type en from './en';

export default {
  'chat.normal': 'Normal',
  'chat.gens': 'Gens',
  'chat.blockWhisper': 'Flüstern blockieren',
  'chat.system': 'Systemnachrichten',
  'chat.log': 'Chatprotokoll',
  'chat.frame': 'Rahmen',
  'chat.size': 'Größe',
  'chat.alpha': 'Transparenz',
  'chat.whisperOff': 'Flüstern ist aus (F3)',
  'chat.emoji.button': 'Emojis',
  'chat.emoji.recent': 'Zuletzt verwendet',
  'chat.latest': 'Zurück zu den neuesten Nachrichten',
  'chat.translate': 'Übersetzen',
  'chat.sameLanguage': 'Diese Zeile ist schon in deiner Sprache.',
  'chat.translateFailed': 'Die Übersetzung ist gerade nicht verfügbar.',
} satisfies Partial<Record<keyof typeof en, string>>;
