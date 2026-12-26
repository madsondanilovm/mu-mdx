import type en from './en';

export default {
  'master.saved': 'Biriken Master Reset',
  'master.total': 'Toplam yapılan: {count}',
  'master.need': 'Her 50 reset 1 Master Reset değerindedir. Sıradaki için toplam {resets} reset, {level}. seviye, {zen} zen gerekir ve PK olmamalısın. 1. seviyeye dönersin ama resetlerin, puanların, eşyaların, büyülerin, sınıfın ve Master Level’ın kalır.',
  'master.now': 'Resetlerin: {resets} / {max}',
  'master.do': 'Master Reset yap',
  'master.sure': 'Emin misin? Geri dönüşü yok.',
  'master.price': 'Her seçenek, eşyanın gücüne göre 1, 2 veya 3 Master Reset tutar, en fazla 3 seçenek. Şans da seçenek sayılır.',
  'master.power': 'Yaptığın her Master Reset, harcansa da harcanmasa da, karakteri hasar, can ve kalkanda kalıcı olarak %1 güçlendirir, en fazla %50. Şu anki bonusun: %{count}.',
  'master.gate': 'MD Shop\'ta en iyi +10 ~ +13 parçalar, mükemmel parçalar ve 2. seviye kanatlar jetonla yalnızca 1 ila 3 Master Reset yapmış olanlara satılır.',
  'master.wings': '3. seviye kanatlar {count} Master Reset eder, en fazla 3 özellikle.',
  'master.item': 'Silah, zırh, kalkan ve kanatlar +15, yüzük ve kolyeler +4 gelir.',
  'master.pick': 'Bir eşya ve özelliklerini seç',
  'master.luck': 'Şans',
  'master.claim': '{count} karşılığında al',
  'master.short': 'Daha çok Master Reset gerekli',
  'master.ok': 'Tamam! Eşya çantanda.',
  'master.bag': 'Çantan dolu. Yer aç ve tekrar dene.',
  'master.failed': 'Olmadı. Şartları kontrol et, diğer pencereleri kapat ve tekrar dene.',
} satisfies Partial<Record<keyof typeof en, string>>;
