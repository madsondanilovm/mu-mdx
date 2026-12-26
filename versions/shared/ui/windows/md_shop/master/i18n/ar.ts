import type en from './en';

export default {
  'master.saved': 'Master Reset المتجمعة',
  'master.total': 'المجموع المنجز: {count}',
  'master.need': 'كل 50 ريسيت تساوي 1 Master Reset. التالي يحتاج إلى {resets} ريسيت إجمالاً، والمستوى {level}، و{zen} زين، ومن دون PK. تعود إلى المستوى 1، لكن تبقى لك الريسيتات والنقاط والأغراض والتعاويذ والفئة وMaster Level.',
  'master.now': 'مرات إعادة الضبط لديك: {resets} من {max}',
  'master.do': 'قم بـ Master Reset',
  'master.sure': 'هل أنت متأكد؟ لا رجعة في ذلك.',
  'master.price': 'كل خيار يكلف 1 أو 2 أو 3 Master Reset حسب قوة الغرض، وبحد أقصى 3 خيارات. الحظ يُحسب خيارًا.',
  'master.power': 'كل Master Reset تنجزه، أنفقته أم لا، يجعل الشخصية أقوى بنسبة 1% للأبد في الضرر والحياة والدرع، حتى 50%. مكافأتك الآن: {count}%.',
  'master.gate': 'في MD Shop، أفضل قطع +10 ~ +13 والقطع الممتازة وأجنحة المستوى 2 تُباع بالعملات فقط لمن أنجز من 1 إلى 3 Master Reset.',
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
