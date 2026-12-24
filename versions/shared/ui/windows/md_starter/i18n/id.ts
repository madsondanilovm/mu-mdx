import type en from './en';

export default {
  'kit.title': 'Kit pemula',
  'kit.intro': 'Hadiah dari MD Shop untuk karakter pertamamu: set excellent dasar +0 sesuai kelasmu, dengan senjata, cincin, dan liontin. Langsung masuk ke gudangmu.',
  'kit.pick': 'Pilih satu opsi excellent untuk setiap bagian',
  'kit.weapon': 'Senjata',
  'kit.armor': 'Set',
  'kit.shield': 'Perisai',
  'kit.ring': 'Cincin',
  'kit.pendant': 'Liontin',
  'kit.claim': 'Kirim ke gudangku',
  'kit.done': 'Selesai! Bicaralah dengan penjaga gudang di kota untuk mengambil kitmu.',
  'kit.vault': 'Gudangmu penuh. Kosongkan tempat lalu coba lagi.',
  'kit.failed': 'Tidak berhasil. Tutup jendela lain lalu coba lagi.',
} satisfies Partial<Record<keyof typeof en, string>>;
