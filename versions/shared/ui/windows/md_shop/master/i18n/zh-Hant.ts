import type en from './en';

export default {
  'master.saved': '累積的大師轉生',
  'master.total': '總共完成：{count}',
  'master.need': '每50次重置可換1次Master Reset。下一次需要累計{resets}次重置、{level}級、{zen}金幣，並且沒有PK。你會回到1級，但重置次數、點數、物品、魔法、職業和Master Level都會保留。',
  'master.now': '你的轉生：{resets} / {max}',
  'master.do': '進行大師轉生',
  'master.sure': '確定嗎？無法復原。',
  'master.price': '每個選項按物品強度花費1、2或3次大師重置，最多3個選項。幸運也算一個選項。',
  'master.power': '每做一次大師重置，無論是否已花掉，角色的傷害、生命和護盾都會永久提高1%，最多50%。你現在的加成：{count}%。',
  'master.gate': '在MD Shop，最好的+10 ~ +13裝備、卓越裝備和2級翅膀，只賣給已做過1到3次大師重置的玩家（用金幣購買時）。',
  'master.wings': '三代翅膀需要 {count} 次大師轉生，最多 3 條屬性。',
  'master.item': '武器、鎧甲、盾牌和翅膀為 +15，戒指和項鍊為 +4。',
  'master.pick': '選擇裝備及其屬性',
  'master.luck': '幸運',
  'master.claim': '用 {count} 次兌換',
  'master.short': '大師轉生次數不足',
  'master.ok': '完成！物品已在你的背包中。',
  'master.bag': '背包已滿。請騰出空間後重試。',
  'master.failed': '未能成功。請檢查條件，關閉其他視窗後重試。',
} satisfies Partial<Record<keyof typeof en, string>>;
