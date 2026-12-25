import type en from './en';

export default {
  'welcome.title': '歡迎來到MU MDx！',
  'welcome.language': '選擇你的語言',
  'welcome.discord': '提問、回報錯誤、活動和一起打怪的夥伴：加入遊戲的Discord。',
  'welcome.more': '了解更多：點擊螢幕左側的「{tab}」。',
  'welcome.start': '開始遊戲',
} satisfies Partial<Record<keyof typeof en, string>>;
