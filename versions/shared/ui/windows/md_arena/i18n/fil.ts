import type en from './en';

export default {
  'arena.title': "PvP Arena",
  'arena.month': "Ranking ngayong buwan",
  'arena.enter': "Pumunta sa Arena",
  'arena.inside': "Nasa lungsod ngayon: {count}",
  'arena.empty': "Wala pang nananalo ngayong buwan. Bakante ang trono.",
  'arena.champion': "Kampeon noong nakaraang buwan: {name}",
  'arena.rules': "Lumaban sa buhangin: walang PK at walang mawawala. Ligtas ang mga upuan. Mas maraming puntos ang mas malakas na kalaban, at ang paulit-ulit na kalaban ay agad na wala nang ibibigay.",
  'arena.record': "{wins} panalo, {losses} talo, pinakamahabang sunod {best}",
  'arena.busy': "Hindi ka makakapunta sa Arena ngayon.",
  'arena.win': "Tinalo ni {winner} si {loser} (+{points})",
  'arena.spree': "Hindi mapigilan si {name}: {count} na sunod-sunod!",
  'arena.king': "Si {name} ang bagong Hari ng Arena!",
} satisfies Partial<Record<keyof typeof en, string>>;
