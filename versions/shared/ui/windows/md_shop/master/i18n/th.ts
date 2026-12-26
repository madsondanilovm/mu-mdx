import type en from './en';

export default {
  'master.saved': 'Master Reset ที่สะสมไว้',
  'master.total': 'ทำไปทั้งหมด: {count}',
  'master.need': 'ทุก 50 รีเซ็ตมีค่าเท่ากับ 1 Master Reset ครั้งต่อไปต้องมีรวม {resets} รีเซ็ต เลเวล {level} เซน {zen} และไม่ติด PK คุณจะกลับไปเลเวล 1 แต่รีเซ็ต แต้ม ไอเทม เวทมนตร์ คลาส และ Master Level ยังอยู่',
  'master.now': 'รีเซ็ตของคุณ: {resets} จาก {max}',
  'master.do': 'ทำ Master Reset',
  'master.sure': 'แน่ใจหรือไม่ ย้อนกลับไม่ได้',
  'master.price': 'แต่ละออปชันใช้ 1, 2 หรือ 3 Master Reset ตามความแรงของไอเทม สูงสุด 3 ออปชัน โชคนับเป็นออปชันด้วย',
  'master.power': 'Master Reset ทุกครั้งที่ทำ จะใช้ไปแล้วหรือไม่ ทำให้ตัวละครแข็งแกร่งขึ้น 1% ถาวรทั้งความเสียหาย พลังชีวิต และโล่ สูงสุด 50% โบนัสของคุณตอนนี้: {count}%',
  'master.gate': 'ใน MD Shop ของ +10 ~ +13 ที่ดีที่สุด ของ excellent และปีกเลเวล 2 ขายด้วยเหรียญเฉพาะผู้ที่ทำ Master Reset แล้ว 1 ถึง 3 ครั้ง',
  'master.wings': 'ปีกเลเวล 3 ราคา {count} Master Reset มีได้สูงสุด 3 ออปชัน',
  'master.item': 'อาวุธ เกราะ โล่ และปีกได้ +15 แหวนและจี้ได้ +4',
  'master.pick': 'เลือกไอเทมและออปชัน',
  'master.luck': 'โชค',
  'master.claim': 'แลกด้วย {count}',
  'master.short': 'Master Reset ไม่พอ',
  'master.ok': 'เสร็จแล้ว! ไอเทมอยู่ในกระเป๋าของคุณ',
  'master.bag': 'กระเป๋าเต็ม กรุณาเพิ่มที่ว่างแล้วลองใหม่',
  'master.failed': 'ไม่สำเร็จ ตรวจสอบเงื่อนไข ปิดหน้าต่างอื่น แล้วลองใหม่',
} satisfies Partial<Record<keyof typeof en, string>>;
