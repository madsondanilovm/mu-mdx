import type en from './en';

export default {
  'welcome.title': 'مرحبًا بك في MU MDx!',
  'welcome.language': 'اختر لغتك',
  'welcome.discord': 'أسئلة وأخطاء وفعاليات ورفاق للصيد: انضم إلى Discord اللعبة.',
  'welcome.more': 'لمعرفة المزيد: اضغط على {tab} في يسار الشاشة.',
  'welcome.start': 'ابدأ اللعب',
} satisfies Partial<Record<keyof typeof en, string>>;
