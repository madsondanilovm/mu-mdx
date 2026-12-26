import type en from './en';

export default {
  'master.saved': 'Master Reset های جمع‌شده',
  'master.total': 'کل انجام‌شده: {count}',
  'master.need': 'هر 50 ریست برابر با 1 Master Reset است. بعدی در مجموع {resets} ریست، سطح {level}، {zen} زن و نداشتن PK می‌خواهد. به سطح 1 برمی‌گردی، اما ریست‌ها، امتیازها، آیتم‌ها، جادوها، کلاس و Master Level می‌مانند.',
  'master.now': 'ریست‌های تو: {resets} از {max}',
  'master.do': 'انجام Master Reset',
  'master.sure': 'مطمئنی؟ راه برگشتی نیست.',
  'master.price': 'هر گزینه بسته به قدرت آیتم 1، 2 یا 3 Master Reset هزینه دارد، حداکثر 3 گزینه. شانس هم گزینه حساب می‌شود.',
  'master.power': 'هر Master Reset که انجام دهید، خرج شده یا نه، شخصیت را برای همیشه 1٪ در آسیب، جان و سپر قوی‌تر می‌کند، تا 50٪. پاداش شما اکنون: {count}٪.',
  'master.gate': 'در MD Shop، بهترین قطعات +10 ~ +13، قطعات ممتاز و بال‌های سطح 2 با سکه فقط به کسی فروخته می‌شود که 1 تا 3 Master Reset انجام داده باشد.',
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
