/** hi text of `src/app`. */

import type en from './en';

export default {
  'notify.wsError': 'WebSocket कनेक्शन त्रुटि',
  'notify.connectionLost': 'सर्वर से कनेक्शन टूट गया',
  'notify.serverListLost': 'सर्वर सूची से कनेक्शन टूट गया',
  'notify.helperStarted': 'MU Helper शुरू हुआ',
  'notify.helperStopped': 'MU Helper बंद हुआ',
  'notify.helperSafeZone': 'MU Helper सुरक्षित क्षेत्र में शुरू नहीं हो सकता',
  'notify.helperCost': 'MU Helper ने {total} Zen खर्च किए',
  'notify.zenCap': 'आप 2,000,000,000 Zen से ज़्यादा नहीं रख सकते',
  'notify.cannotSell': 'यह आइटम बेचा नहीं जा सकता',
  'notify.merchantRefuses': 'व्यापारी को वह आइटम नहीं चाहिए',
  'notify.learnedSkill': 'आपने स्किल {name} सीख ली है',
  'notify.storageOpen': 'तिजोरी खुली होने पर आप आइटम इस्तेमाल नहीं कर सकते',
  'notify.upgradeNeedsServer': 'अपग्रेड के लिए सर्वर चाहिए',
  'notify.noAnswerRestored': 'सर्वर ने जवाब नहीं दिया - आइटम वापस रखा गया',
  'notify.cannotBuy': 'आप वह आइटम नहीं खरीद सकते',
  'notify.updateAvailable': 'नया वर्शन आ गया है: सर्वर सूची पर लौटते ही पेज फिर से लोड होगा।',
  'update.title': 'गेम अपडेट करने के लिए डिस्कनेक्ट किया गया',
  'update.needed': 'अपडेट ज़रूरी है',
  'update.text': 'नया संस्करण तैयार है। अपडेट करके गेम में लौटने के लिए क्लिक करें।',
  'update.waiting': 'अपडेट इंस्टॉल हो रहा है। इसमें लगभग दो मिनट लगते हैं, और तैयार होने पर बटन जल उठेगा।',
  'update.button': 'गेम अपडेट करें',
  'update.soon': 'गेम {seconds} सेकंड में अपडेट होगा। आप डिस्कनेक्ट हो जाएँगे; आपका किरदार सेव है।',
} satisfies Partial<Record<keyof typeof en, string>>;
