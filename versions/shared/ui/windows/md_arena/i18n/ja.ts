import type en from './en';

export default {
  'arena.title': "PvPアリーナ",
  'arena.month': "今月のランキング",
  'arena.enter': "アリーナへ行く",
  'arena.inside': "街にいる人数: {count}",
  'arena.empty': "今月の勝者はまだいません。王座は空いています。",
  'arena.champion': "先月の王者: {name}",
  'arena.rules': "砂の上で戦おう。PKにならず、何も失いません。観客席は安全です。強い相手に勝つほど点が高く、同じ相手ばかり倒すとすぐに0点になります。",
  'arena.record': "{wins}勝 {losses}敗 最高連勝 {best}",
  'arena.busy': "今はアリーナへ行けません。",
  'arena.win': "{winner} が {loser} を倒した (+{points})",
  'arena.spree': "{name} が止まらない: {count}連勝!",
  'arena.king': "{name} が新しいアリーナの王!",
} satisfies Partial<Record<keyof typeof en, string>>;
