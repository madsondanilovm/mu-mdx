import type en from './en';

export default {
  'master.saved': 'जमा Master Reset',
  'master.total': 'कुल किए गए: {count}',
  'master.need': '{resets} रीसेट, लेवल {level}, {zen} ज़ेन और कोई PK नहीं चाहिए। रीसेट, लेवल और अंक शुरुआत पर लौटते हैं। चीज़ें, जादू, क्लास और Master Level रहते हैं।',
  'master.now': 'आपके रीसेट: {max} में से {resets}',
  'master.do': 'Master Reset करें',
  'master.sure': 'क्या आप निश्चित हैं? वापसी नहीं है।',
  'master.price': '1 Master Reset = आपकी पसंद की 1 चीज़ 1 विकल्प के साथ, 2 = 2 विकल्प, 3 = 3 विकल्प (अधिकतम)। भाग्य भी एक विकल्प गिना जाता है।',
  'master.wings': 'लेवल 3 पंखों की कीमत {count} Master Reset है, 3 विकल्प तक।',
  'master.item': 'हथियार, कवच, ढाल और पंख +15 मिलते हैं, अंगूठी और पेंडेंट +4।',
  'master.pick': 'एक चीज़ और उसके विकल्प चुनें',
  'master.luck': 'भाग्य',
  'master.claim': '{count} में लें',
  'master.short': 'आपको और Master Reset चाहिए',
  'master.ok': 'हो गया! चीज़ आपके बैग में है।',
  'master.bag': 'आपका बैग भरा है। जगह बनाएँ और फिर कोशिश करें।',
  'master.failed': 'नहीं हुआ। शर्तें देखें, दूसरी विंडो बंद करें और फिर कोशिश करें।',
} satisfies Partial<Record<keyof typeof en, string>>;
