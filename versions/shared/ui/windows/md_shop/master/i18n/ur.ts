import type en from './en';

export default {
  'master.saved': 'جمع شدہ Master Reset',
  'master.total': 'کل کیے گئے: {count}',
  'master.need': 'ہر 50 ری سیٹ 1 Master Reset کے برابر ہیں۔ اگلے کے لیے کل {resets} ری سیٹ، لیول {level}، {zen} زین اور بغیر PK ہونا ضروری ہے۔ آپ لیول 1 پر واپس جاتے ہیں، مگر ری سیٹ، پوائنٹس، آئٹمز، جادو، کلاس اور Master Level برقرار رہتے ہیں۔',
  'master.now': 'آپ کے ری سیٹ: {max} میں سے {resets}',
  'master.do': 'Master Reset کریں',
  'master.sure': 'کیا آپ کو یقین ہے؟ واپسی ممکن نہیں۔',
  'master.price': 'ہر آپشن کی قیمت آئٹم کی طاقت کے مطابق 1، 2 یا 3 Master Reset ہے، زیادہ سے زیادہ 3 آپشن۔ قسمت بھی آپشن شمار ہوتی ہے۔',
  'master.power': 'ہر کیا ہوا Master Reset، خرچ ہو یا نہ ہو، کردار کو نقصان، زندگی اور شیلڈ میں ہمیشہ کے لیے 1٪ مضبوط کرتا ہے، 50٪ تک۔ آپ کا بونس اب: {count}٪۔',
  'master.gate': 'MD Shop میں بہترین +10 ~ +13 ٹکڑے، ایکسیلنٹ ٹکڑے اور لیول 2 پر سکوں سے صرف اسے ملتے ہیں جس نے 1 سے 3 Master Reset کر لیے ہوں۔',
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
