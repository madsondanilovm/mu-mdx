import type en from './en';

export default {
  'arena.title': "PvP Arenası",
  'arena.month': "Ayın sıralaması",
  'arena.enter': "Arenaya git",
  'arena.inside': "Şu an şehirde: {count}",
  'arena.empty': "Bu ay kimse kazanmadı. Taht boş.",
  'arena.champion': "Geçen ayın şampiyonu: {name}",
  'arena.rules': "Kumda savaş: PK yok, kayıp yok. Tribünler güvenli. Güçlü rakip daha çok puan verir; hep aynı rakip kısa sürede hiç vermez.",
  'arena.record': "{wins} galibiyet, {losses} yenilgi, en iyi seri {best}",
  'arena.busy': "Şu an Arenaya gidemezsin.",
  'arena.win': "{winner}, {loser} adlı oyuncuyu yendi (+{points})",
  'arena.spree': "{name} durdurulamıyor: üst üste {count}!",
  'arena.king': "Arenanın yeni kralı {name}!",
} satisfies Partial<Record<keyof typeof en, string>>;
