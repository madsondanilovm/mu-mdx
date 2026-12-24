import type en from './en';

export default {
  'master.saved': 'Master Reset ที่สะสมไว้',
  'master.total': 'ทำไปทั้งหมด: {count}',
  'master.need': 'ต้องมี {resets} รีเซ็ต เลเวล {level} {zen} เซน และไม่ติด PK จำนวนรีเซ็ต เลเวล และแต้มจะกลับไปเริ่มต้น ไอเทม เวทมนตร์ คลาส และ Master Level ยังอยู่',
  'master.now': 'รีเซ็ตของคุณ: {resets} จาก {max}',
  'master.do': 'ทำ Master Reset',
  'master.sure': 'แน่ใจหรือไม่ ย้อนกลับไม่ได้',
  'master.price': '1 Master Reset = ไอเทมที่เลือกเอง 1 ชิ้น มี 1 ออปชัน, 2 = 2 ออปชัน, 3 = 3 ออปชัน (สูงสุด) โชคนับเป็นออปชันด้วย',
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
