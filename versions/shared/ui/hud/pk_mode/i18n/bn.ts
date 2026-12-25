import type en from './en';

export default {
  'pk.mode': 'PK মোড',
  'pk.hint': 'চালু: Ctrl না ধরে অন্য খেলোয়াড়দের আক্রমণ করেন। আপনার দল নিরাপদ।',
} satisfies Partial<Record<keyof typeof en, string>>;
