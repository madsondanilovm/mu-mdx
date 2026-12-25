import type en from './en';

export default {
  'pk.mode': 'حالت PK',
  'pk.hint': 'روشن: بدون نگه داشتن Ctrl به بازیکنان دیگر حمله می‌کنی. گروهت در امان است.',
} satisfies Partial<Record<keyof typeof en, string>>;
