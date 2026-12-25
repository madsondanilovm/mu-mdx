import type en from './en';

export default {
  'master.saved': 'Master Reset المتجمعة',
  'master.total': 'المجموع المنجز: {count}',
  'master.need': 'يتطلب {resets} إعادة ضبط والمستوى {level} و {zen} زن وعدم وجود PK. تعود مرات إعادة الضبط والمستوى والنقاط إلى البداية. تبقى الأغراض والسحر والفئة و Master Level.',
  'master.now': 'مرات إعادة الضبط لديك: {resets} من {max}',
  'master.do': 'قم بـ Master Reset',
  'master.sure': 'هل أنت متأكد؟ لا رجعة في ذلك.',
  'master.price': '1 Master Reset = غرض واحد من اختيارك مع خيار واحد، 2 = خياران، 3 = ثلاثة خيارات (الحد الأقصى). الحظ يُحسب خيارًا.',
  'master.wings': 'أجنحة المستوى 3 تكلف {count} Master Reset، مع 3 خيارات كحد أقصى.',
  'master.item': 'الأسلحة والدروع والتروس والأجنحة تأتي +15، والخواتم والقلادات +4.',
  'master.pick': 'اختر غرضًا وخياراته',
  'master.luck': 'الحظ',
  'master.claim': 'استبدل مقابل {count}',
  'master.short': 'تحتاج إلى مزيد من Master Reset',
  'master.ok': 'تم! الغرض في حقيبتك.',
  'master.bag': 'حقيبتك ممتلئة. أفرغ مكانًا وحاول مجددًا.',
  'master.failed': 'لم ينجح الأمر. راجع المتطلبات وأغلق النوافذ الأخرى وحاول مجددًا.',
} satisfies Partial<Record<keyof typeof en, string>>;
