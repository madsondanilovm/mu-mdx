import type en from './en';

export default {
  'pk.mode': 'Chế độ PK',
  'pk.hint': 'Bật: bạn tấn công người chơi khác mà không cần giữ Ctrl. Tổ đội của bạn an toàn.',
} satisfies Partial<Record<keyof typeof en, string>>;
