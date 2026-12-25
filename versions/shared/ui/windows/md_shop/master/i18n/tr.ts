import type en from './en';

export default {
  'master.saved': 'Biriken Master Reset',
  'master.total': 'Toplam yapılan: {count}',
  'master.need': '{resets} reset, {level}. seviye, {zen} zen ve PK olmaması gerekir. Resetlerin, seviyen ve puanların başa döner. Eşyalar, büyüler, sınıf ve Master Level kalır.',
  'master.now': 'Resetlerin: {resets} / {max}',
  'master.do': 'Master Reset yap',
  'master.sure': 'Emin misin? Geri dönüşü yok.',
  'master.price': '1 Master Reset = 1 özellikli seçtiğin 1 eşya, 2 = 2 özellik, 3 = 3 özellik (en fazla). Şans da bir özellik sayılır.',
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
