import type en from './en';

export default {
  'master.saved': 'जमा Master Reset',
  'master.total': 'कुल किए गए: {count}',
  'master.need': 'हर 50 रीसेट 1 Master Reset के बराबर हैं। अगले के लिए कुल {resets} रीसेट, लेवल {level}, {zen} ज़ेन और बिना PK होना ज़रूरी है। आप लेवल 1 पर लौटते हैं, लेकिन रीसेट, पॉइंट, आइटम, जादू, क्लास और Master Level बने रहते हैं।',
  'master.now': 'आपके रीसेट: {max} में से {resets}',
  'master.do': 'Master Reset करें',
  'master.sure': 'क्या आप निश्चित हैं? वापसी नहीं है।',
  'master.price': 'हर विकल्प की कीमत आइटम की ताकत के अनुसार 1, 2 या 3 Master Reset है, ज़्यादा से ज़्यादा 3 विकल्प। भाग्य भी विकल्प गिना जाता है।',
  'master.power': 'हर किया हुआ Master Reset, खर्च हो या नहीं, पात्र को नुकसान, जीवन और ढाल में हमेशा के लिए 1% मज़बूत करता है, 50% तक। आपका बोनस अभी: {count}%.',
  'master.gate': 'MD Shop में सबसे अच्छे +10 ~ +13 टुकड़े, एक्सीलेंट टुकड़े और लेवल 2 पंख सिक्कों से सिर्फ़ उसे मिलते हैं जिसने 1 से 3 Master Reset कर लिए हों।',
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
