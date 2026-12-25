import type en from './en';

export default {
  'master.saved': 'جمع شدہ Master Reset',
  'master.total': 'کل کیے گئے: {count}',
  'master.need': '{resets} ری سیٹ، لیول {level}، {zen} زین اور PK نہ ہونا ضروری ہے۔ ری سیٹ، لیول اور پوائنٹس شروع پر آ جاتے ہیں۔ چیزیں، جادو، کلاس اور Master Level رہتے ہیں۔',
  'master.now': 'آپ کے ری سیٹ: {max} میں سے {resets}',
  'master.do': 'Master Reset کریں',
  'master.sure': 'کیا آپ کو یقین ہے؟ واپسی ممکن نہیں۔',
  'master.price': '1 Master Reset = آپ کی پسند کی 1 چیز 1 خوبی کے ساتھ، 2 = 2 خوبیاں، 3 = 3 خوبیاں (زیادہ سے زیادہ)۔ قسمت بھی خوبی شمار ہوتی ہے۔',
  'master.wings': 'لیول 3 کے پروں کی قیمت {count} Master Reset ہے، 3 خوبیوں تک۔',
  'master.item': 'ہتھیار، زرہ، ڈھال اور پر +15 ملتے ہیں، انگوٹھیاں اور لاکٹ +4۔',
  'master.pick': 'ایک چیز اور اس کی خوبیاں چنیں',
  'master.luck': 'قسمت',
  'master.claim': '{count} کے بدلے لیں',
  'master.short': 'آپ کو مزید Master Reset چاہئیں',
  'master.ok': 'ہو گیا! چیز آپ کے بیگ میں ہے۔',
  'master.bag': 'آپ کا بیگ بھرا ہوا ہے۔ جگہ خالی کریں اور دوبارہ کوشش کریں۔',
  'master.failed': 'نہیں ہو سکا۔ شرائط دیکھیں، دوسری ونڈوز بند کریں اور دوبارہ کوشش کریں۔',
} satisfies Partial<Record<keyof typeof en, string>>;
