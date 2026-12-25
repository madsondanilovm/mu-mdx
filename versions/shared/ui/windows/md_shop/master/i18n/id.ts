import type en from './en';

export default {
  'master.saved': 'Master Reset terkumpul',
  'master.total': 'Total dilakukan: {count}',
  'master.need': 'Butuh {resets} reset, level {level}, {zen} zen, dan tanpa PK. Reset, level, dan poinmu kembali ke awal. Barang, sihir, kelas, dan Master Level tetap ada.',
  'master.now': 'Resetmu: {resets} dari {max}',
  'master.do': 'Lakukan Master Reset',
  'master.sure': 'Kamu yakin? Tidak bisa dibatalkan.',
  'master.price': '1 Master Reset = 1 barang pilihanmu dengan 1 opsi, 2 = 2 opsi, 3 = 3 opsi (maksimal). Luck dihitung sebagai opsi.',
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
