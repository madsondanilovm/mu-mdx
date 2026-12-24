/** English text of the `chat` HUD element. See src/i18n/readme.md. */

const en = {
  'chat.normal': 'Normal',
  'chat.gens': 'Gens',
  'chat.blockWhisper': 'Block whisper',
  'chat.system': 'System messages',
  'chat.log': 'Chat log',
  'chat.frame': 'Frame',
  'chat.size': 'Size',
  'chat.alpha': 'Transparency',
  'chat.whisperOff': 'Whispering is off (F3)',
  'chat.emoji.button': 'Emojis',
  'chat.emoji.recent': 'Recently used',
  'chat.latest': 'Back to the newest messages',
  'chat.tag.notice': 'Notice',
  'chat.tag.whisper': 'Whisper',
  'chat.options': 'Chat options',
  'chat.letters': 'Letters',
  'chat.invite': 'Press Enter to talk',
  'chat.send': 'Send',
  'chat.whisperTo': '@name',
  'chat.translate': 'Translate',
  'chat.sameLanguage': 'This line is already in your language.',
  'chat.translateFailed': 'The translation is not available right now.',
};

export default en;

declare module '@/i18n' {
  interface TextOwners {
    'versions/shared/ui/hud/chat': typeof en;
  }
}
