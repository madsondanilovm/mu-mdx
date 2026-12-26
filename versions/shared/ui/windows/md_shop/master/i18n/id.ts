import type en from './en';

export default {
  'master.saved': 'Master Reset terkumpul',
  'master.total': 'Total dilakukan: {count}',
  'master.need': 'Setiap 50 reset bernilai 1 Master Reset. Yang berikutnya butuh total {resets} reset, level {level}, {zen} zen, dan tanpa PK. Kamu kembali ke level 1, tetapi reset, poin, item, sihir, kelas, dan Master Level tetap ada.',
  'master.now': 'Resetmu: {resets} dari {max}',
  'master.do': 'Lakukan Master Reset',
  'master.sure': 'Kamu yakin? Tidak bisa dibatalkan.',
  'master.price': 'Setiap opsi berharga 1, 2 atau 3 Master Reset, sesuai kekuatan item, paling banyak 3 opsi. Luck dihitung sebagai opsi.',
  'master.power': 'Setiap Master Reset yang kamu lakukan, terpakai atau tidak, membuat karakter 1% lebih kuat selamanya dalam damage, HP dan perisai, hingga 50%. Bonusmu sekarang: {count}%.',
  'master.gate': 'Di MD Shop, barang +10 ~ +13 terbaik, barang excellent dan sayap level 2 dijual dengan koin hanya untuk yang sudah melakukan 1 sampai 3 Master Reset.',
  'master.wings': 'Sayap level 3 seharga {count} Master Reset, hingga 3 opsi.',
  'master.item': 'Senjata, zirah, perisai, dan sayap datang +15, cincin dan liontin +4.',
  'master.pick': 'Pilih barang dan opsinya',
  'master.luck': 'Luck',
  'master.claim': 'Tukar dengan {count}',
  'master.short': 'Master Reset belum cukup',
  'master.ok': 'Selesai! Barang ada di tasmu.',
  'master.bag': 'Tasmu penuh. Kosongkan tempat lalu coba lagi.',
  'master.failed': 'Tidak berhasil. Periksa syaratnya, tutup jendela lain, lalu coba lagi.',
} satisfies Partial<Record<keyof typeof en, string>>;
