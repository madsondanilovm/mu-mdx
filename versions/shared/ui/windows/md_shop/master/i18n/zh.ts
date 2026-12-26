import type en from './en';

export default {
  'master.saved': '累积的大师转生',
  'master.total': '总共完成：{count}',
  'master.need': '每50次重置可换1次Master Reset。下一次需要累计{resets}次重置、{level}级、{zen}金币，并且没有PK。你会回到1级，但重置次数、点数、物品、魔法、职业和Master Level都会保留。',
  'master.now': '你的转生：{resets} / {max}',
  'master.do': '进行大师转生',
  'master.sure': '确定吗？无法撤销。',
  'master.price': '每个选项按物品强度花费1、2或3次大师重置，最多3个选项。幸运也算一个选项。',
  'master.power': '每做一次大师重置，无论是否已花掉，角色的伤害、生命和护盾都会永久提高1%，最多50%。你现在的加成：{count}%。',
  'master.gate': '在MD Shop，最好的+10 ~ +13装备、卓越装备和2级翅膀，只卖给已做过1到3次大师重置的玩家（用金币购买时）。',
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
