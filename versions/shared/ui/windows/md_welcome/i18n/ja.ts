import type en from './en';

export default {
  'welcome.title': 'MU MDxへようこそ！',
  'welcome.language': '言語を選んでください',
  'welcome.discord': '質問、バグ、イベント、狩り仲間はこちら。ゲームのDiscordに参加しましょう。',
  'welcome.more': 'もっと知る: 画面左の「{tab}」をクリック。',
  'welcome.start': 'ゲームを始める',
} satisfies Partial<Record<keyof typeof en, string>>;
