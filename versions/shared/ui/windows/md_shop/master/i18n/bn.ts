import type en from './en';

export default {
  'master.saved': 'জমা Master Reset',
  'master.total': 'মোট করা হয়েছে: {count}',
  'master.need': 'প্রতি 50টি রিসেট 1টি Master Reset-এর সমান। পরেরটির জন্য মোট {resets}টি রিসেট, লেভেল {level}, {zen} জেন এবং PK ছাড়া থাকা দরকার। আপনি লেভেল 1-এ ফিরবেন, কিন্তু রিসেট, পয়েন্ট, আইটেম, জাদু, ক্লাস ও Master Level থেকে যাবে।',
  'master.now': 'আপনার রিসেট: {max}টির মধ্যে {resets}টি',
  'master.do': 'Master Reset করুন',
  'master.sure': 'আপনি কি নিশ্চিত? ফেরার পথ নেই।',
  'master.price': 'আইটেমের শক্তি অনুযায়ী প্রতিটি অপশনের দাম 1, 2 বা 3 Master Reset, সর্বোচ্চ 3টি অপশন। ভাগ্যও অপশন হিসেবে গোনা হয়।',
  'master.power': 'প্রতিটি করা Master Reset, খরচ হোক বা না হোক, চরিত্রকে ক্ষতি, জীবন ও ঢালে চিরতরে 1% শক্তিশালী করে, 50% পর্যন্ত। এখন আপনার বোনাস: {count}%।',
  'master.gate': 'MD Shop-এ সেরা +10 ~ +13 টুকরো, এক্সিলেন্ট টুকরো ও লেভেল 2 ডানা কয়েনে শুধু তাদের কাছে বিক্রি হয় যারা 1 থেকে 3টি Master Reset করেছে।',
  'master.wings': 'লেভেল 3 ডানার দাম {count} Master Reset, সর্বোচ্চ 3টি গুণসহ।',
  'master.item': 'অস্ত্র, বর্ম, ঢাল ও ডানা +15 আসে, আংটি ও লকেট +4।',
  'master.pick': 'একটি জিনিস ও তার গুণ বাছুন',
  'master.luck': 'ভাগ্য',
  'master.claim': '{count} দিয়ে নিন',
  'master.short': 'আরও Master Reset দরকার',
  'master.ok': 'হয়ে গেছে! জিনিসটি আপনার ব্যাগে আছে।',
  'master.bag': 'আপনার ব্যাগ ভর্তি। জায়গা খালি করে আবার চেষ্টা করুন।',
  'master.failed': 'হয়নি। শর্তগুলো দেখুন, অন্য উইন্ডো বন্ধ করে আবার চেষ্টা করুন।',
} satisfies Partial<Record<keyof typeof en, string>>;
