import type en from './en';

export default {
  'pk.mode': 'โหมด PK',
  'pk.hint': 'เปิด: คุณโจมตีผู้เล่นอื่นได้โดยไม่ต้องกด Ctrl ค้าง ปาร์ตี้ของคุณปลอดภัย',
} satisfies Partial<Record<keyof typeof en, string>>;
