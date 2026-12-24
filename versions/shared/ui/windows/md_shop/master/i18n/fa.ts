import type en from './en';

export default {
  'master.saved': 'Master Reset های جمع‌شده',
  'master.total': 'کل انجام‌شده: {count}',
  'master.need': 'به {resets} ریست، لول {level}، {zen} زن و نداشتن PK نیاز دارد. ریست‌ها، لول و امتیازها به آغاز برمی‌گردند. آیتم‌ها، جادوها، کلاس و Master Level می‌مانند.',
  'master.now': 'ریست‌های تو: {resets} از {max}',
  'master.do': 'انجام Master Reset',
  'master.sure': 'مطمئنی؟ راه برگشتی نیست.',
  'master.price': '1 Master Reset = یک آیتم دلخواه با 1 ویژگی، 2 = 2 ویژگی، 3 = 3 ویژگی (بیشترین). شانس هم یک ویژگی حساب می‌شود.',
  'master.wings': 'بال لول 3 برابر {count} Master Reset است، با حداکثر 3 ویژگی.',
  'master.item': 'سلاح، زره، سپر و بال +15 و انگشتر و گردنبند +4 می‌آیند.',
  'master.pick': 'یک آیتم و ویژگی‌هایش را انتخاب کن',
  'master.luck': 'شانس',
  'master.claim': 'دریافت با {count}',
  'master.short': 'Master Reset بیشتری لازم داری',
  'master.ok': 'انجام شد! آیتم در کیف توست.',
  'master.bag': 'کیفت پر است. جا باز کن و دوباره امتحان کن.',
  'master.failed': 'نشد. شرایط را بررسی کن، پنجره‌های دیگر را ببند و دوباره امتحان کن.',
} satisfies Partial<Record<keyof typeof en, string>>;
