import type en from './en';

export default {
  'master.saved': '累积的大师转生',
  'master.total': '总共完成：{count}',
  'master.need': '需要 {resets} 次转生、{level} 级、{zen} 金币且没有 PK。转生次数、等级和点数回到起点。物品、魔法、职业和大师等级保留。',
  'master.now': '你的转生：{resets} / {max}',
  'master.do': '进行大师转生',
  'master.sure': '确定吗？无法撤销。',
  'master.price': '1 次大师转生 = 任选 1 件带 1 条属性的装备，2 次 = 2 条，3 次 = 3 条（上限）。幸运也算一条属性。',
  'master.wings': '三代翅膀需要 {count} 次大师转生，最多 3 条属性。',
  'master.item': '武器、铠甲、盾牌和翅膀为 +15，戒指和项链为 +4。',
  'master.pick': '选择装备及其属性',
  'master.luck': '幸运',
  'master.claim': '用 {count} 次兑换',
  'master.short': '大师转生次数不足',
  'master.ok': '完成！物品已在你的背包中。',
  'master.bag': '背包已满。请腾出空间后重试。',
  'master.failed': '未能成功。请检查条件，关闭其他窗口后重试。',
} satisfies Partial<Record<keyof typeof en, string>>;
