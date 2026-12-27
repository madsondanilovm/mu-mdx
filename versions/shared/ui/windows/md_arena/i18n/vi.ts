import type en from './en';

export default {
  'arena.title': "Đấu trường PvP",
  'arena.month': "Xếp hạng tháng này",
  'arena.enter': "Đến Đấu trường",
  'arena.inside': "Đang trong thành: {count}",
  'arena.empty': "Tháng này chưa ai thắng. Ngai vàng còn trống.",
  'arena.champion': "Nhà vô địch tháng trước: {name}",
  'arena.rules': "Chiến đấu trên cát: không bị PK và không mất gì. Khán đài an toàn. Thắng đối thủ mạnh hơn được nhiều điểm hơn, thắng mãi một người sẽ sớm không còn điểm.",
  'arena.record': "{wins} thắng, {losses} thua, chuỗi dài nhất {best}",
  'arena.busy': "Bây giờ bạn không thể đến Đấu trường.",
  'arena.win': "{winner} đã hạ {loser} (+{points})",
  'arena.spree': "{name} không thể cản nổi: {count} trận liên tiếp!",
  'arena.king': "{name} là Vua Đấu trường mới!",
} satisfies Partial<Record<keyof typeof en, string>>;
