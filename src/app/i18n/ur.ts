/** ur text of `src/app`. */

import type en from './en';

export default {
  'notify.wsError': 'WebSocket کنکشن میں خرابی',
  'notify.connectionLost': 'سرور سے کنکشن ٹوٹ گیا',
  'notify.serverListLost': 'سرور فہرست سے کنکشن ٹوٹ گیا',
  'notify.helperStarted': 'MU Helper شروع ہو گیا',
  'notify.helperStopped': 'MU Helper رک گیا',
  'notify.helperSafeZone': 'محفوظ علاقے میں MU Helper شروع نہیں ہو سکتا',
  'notify.helperCost': 'MU Helper نے {total} Zen خرچ کیے',
  'notify.zenCap': 'آپ 2,000,000,000 Zen سے زیادہ نہیں اٹھا سکتے',
  'notify.cannotSell': 'یہ آئٹم بیچا نہیں جا سکتا',
  'notify.merchantRefuses': 'سوداگر یہ آئٹم نہیں لینا چاہتا',
  'notify.learnedSkill': 'آپ نے سکل سیکھ لی: {name}',
  'notify.storageOpen': 'تجوری کھلی ہو تو آپ آئٹم استعمال نہیں کر سکتے',
  'notify.upgradeNeedsServer': 'اپ گریڈ کے لیے سرور درکار ہے',
  'notify.noAnswerRestored': 'سرور نے جواب نہیں دیا - آئٹم واپس کر دیا گیا',
  'notify.cannotBuy': 'آپ یہ آئٹم نہیں خرید سکتے',
  'notify.updateAvailable': 'نیا ورژن آ گیا ہے: سرور فہرست پر واپس آتے ہی صفحہ دوبارہ لوڈ ہو گا۔',
  'update.title': 'گیم اپ ڈیٹ کرنے کے لیے رابطہ منقطع ہوا',
  'update.needed': 'اپ ڈیٹ ضروری ہے',
  'update.text': 'نیا ورژن تیار ہے۔ اپ ڈیٹ کرنے اور گیم میں واپس آنے کے لیے کلک کریں۔',
  'update.waiting': 'اپ ڈیٹ انسٹال ہو رہا ہے۔ اس میں تقریباً دو منٹ لگتے ہیں، اور تیار ہونے پر بٹن روشن ہو جائے گا۔',
  'update.button': 'گیم اپ ڈیٹ کریں',
  'update.soon': 'گیم {seconds} سیکنڈ میں اپ ڈیٹ ہوگی۔ آپ کا رابطہ منقطع ہو جائے گا؛ آپ کا کردار محفوظ ہے۔',
} satisfies Partial<Record<keyof typeof en, string>>;
