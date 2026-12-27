import type en from './en';

export default {
  'arena.title': "PvP竞技场",
  'arena.month': "本月排行",
  'arena.enter': "前往竞技场",
  'arena.inside': "城中人数：{count}",
  'arena.empty': "本月还没有人获胜，王座空缺。",
  'arena.champion': "上月冠军：{name}",
  'arena.rules': "在沙地上战斗：不会红名，也不会损失任何东西。看台是安全区。击败更强的对手得分更多，反复击败同一人很快就没有分。",
  'arena.record': "{wins}胜 {losses}负，最高连胜 {best}",
  'arena.busy': "现在无法前往竞技场。",
  'arena.win': "{winner} 击败了 {loser} (+{points})",
  'arena.spree': "{name} 势不可挡：{count} 连胜！",
  'arena.king': "{name} 成为新的竞技场之王！",
} satisfies Partial<Record<keyof typeof en, string>>;
