/** Thai text of the `vault` window. */

import type en from './en';

export default {
  'vault.depositJewels': 'อัญมณี',
  'vault.depositJewelsHint': 'ย้ายอัญมณีทั้งหมดจากกระเป๋าไปที่คลัง',

  'vault.title': 'คลัง',
  'vault.unlocked': 'ปลดล็อกแล้ว',
  'vault.locked': 'ล็อกอยู่',
  'vault.fee': 'ค่าธรรมเนียม',
  'vault.deposit': 'ฝากเซน',
  'vault.withdraw': 'ถอนเซน',
  'vault.pin': 'รหัสคลัง',
  'vault.more': 'พื้นที่เพิ่ม',
  'vault.hint': 'คลัง {count} จาก 50 เปิดได้ทุกที่ด้วย /bau 1 ถึง /bau {count} อยากได้เพิ่ม: ส่วนขยายคลัง ใน MD Shop',
} satisfies Partial<Record<keyof typeof en, string>>;
