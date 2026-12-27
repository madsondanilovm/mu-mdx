import type en from './en';

export default {
  'arena.title': "Arena PvP",
  'arena.month': "Peringkat bulan ini",
  'arena.enter': "Pergi ke Arena",
  'arena.inside': "Di kota sekarang: {count}",
  'arena.empty': "Belum ada yang menang bulan ini. Takhta kosong.",
  'arena.champion': "Juara bulan lalu: {name}",
  'arena.rules': "Bertarunglah di pasir: tanpa PK dan tanpa kerugian. Tribun aman. Mengalahkan lawan yang lebih kuat memberi lebih banyak poin, lawan yang sama terus-menerus segera tidak memberi apa-apa.",
  'arena.record': "{wins} menang, {losses} kalah, rekor beruntun {best}",
  'arena.busy': "Kamu tidak bisa ke Arena sekarang.",
  'arena.win': "{winner} mengalahkan {loser} (+{points})",
  'arena.spree': "{name} tak terbendung: {count} beruntun!",
  'arena.king': "{name} adalah Raja Arena yang baru!",
} satisfies Partial<Record<keyof typeof en, string>>;
