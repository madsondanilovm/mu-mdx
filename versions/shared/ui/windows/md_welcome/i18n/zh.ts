import type en from './en';

export default {
  'welcome.title': '欢迎来到MU MDx！',
  'welcome.language': '选择你的语言',
  'welcome.discord': '提问、反馈错误、活动和一起打怪的伙伴：加入游戏的Discord。',
  'welcome.more': '了解更多：点击屏幕左侧的“{tab}”。',
  'welcome.start': '开始游戏',
} satisfies Partial<Record<keyof typeof en, string>>;
