import type en from './en';

export default {
  'master.saved': 'জমা Master Reset',
  'master.total': 'মোট করা হয়েছে: {count}',
  'master.need': '{resets}টি রিসেট, লেভেল {level}, {zen} জেন এবং PK না থাকা দরকার। রিসেট, লেভেল ও পয়েন্ট শুরুতে ফিরে যায়। জিনিস, জাদু, ক্লাস ও Master Level থাকে।',
  'master.now': 'আপনার রিসেট: {max}টির মধ্যে {resets}টি',
  'master.do': 'Master Reset করুন',
  'master.sure': 'আপনি কি নিশ্চিত? ফেরার পথ নেই।',
  'master.price': '1 Master Reset = 1টি গুণসহ আপনার পছন্দের 1টি জিনিস, 2 = 2টি গুণ, 3 = 3টি গুণ (সর্বোচ্চ)। ভাগ্যও একটি গুণ হিসেবে ধরা হয়।',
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
