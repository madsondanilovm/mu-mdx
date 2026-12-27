import type en from './en';

export default {
  'arena.title': "PvP競技場",
  'arena.month': "本月排行",
  'arena.enter': "前往競技場",
  'arena.inside': "城中人數：{count}",
  'arena.empty': "本月還沒有人獲勝，王座空缺。",
  'arena.champion': "上月冠軍：{name}",
  'arena.rules': "在沙地上戰鬥：不會紅名，也不會損失任何東西。看台是安全區。擊敗更強的對手得分更多，反覆擊敗同一人很快就沒有分。",
  'arena.record': "{wins}勝 {losses}負，最高連勝 {best}",
  'arena.busy': "現在無法前往競技場。",
  'arena.win': "{winner} 擊敗了 {loser} (+{points})",
  'arena.spree': "{name} 勢不可擋：{count} 連勝！",
  'arena.king': "{name} 成為新的競技場之王！",
} satisfies Partial<Record<keyof typeof en, string>>;
