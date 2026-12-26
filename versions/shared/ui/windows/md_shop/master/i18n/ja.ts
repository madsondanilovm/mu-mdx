import type en from './en';

export default {
  'master.saved': '貯まったマスターリセット',
  'master.total': '合計回数：{count}',
  'master.need': '50リセットごとにMaster Reset 1回分になります。次は累計{resets}リセット、レベル{level}、{zen}ゼンが必要で、PK状態ではできません。レベル1に戻りますが、リセット数、ポイント、アイテム、魔法、クラス、Master Levelは残ります。',
  'master.now': 'あなたのリセット：{resets} / {max}',
  'master.do': 'マスターリセットをする',
  'master.sure': '本当によろしいですか？元に戻せません。',
  'master.price': 'オプション1つの値段は、アイテムの強さに応じてマスターリセット1、2、3回分です。オプションは最大3つで、幸運も1つに数えます。',
  'master.power': 'マスターリセットを1回行うごとに、使ったかどうかに関係なく、キャラクターの攻撃力、HP、シールドが永久に1%上がります（最大50%）。現在のボーナス: {count}%',
  'master.gate': 'MD Shopでは、最高級の+10 ~ +13装備、エクセレント装備、レベル2の翼は、マスターリセットを1から3回行った人だけがコインで買えます。',
  'master.wings': '3 次の翼はマスターリセット {count} 回分で、オプションは最大 3 個です。',
  'master.item': '武器、防具、盾、翼は +15、指輪とペンダントは +4 で届きます。',
  'master.pick': 'アイテムとオプションを選んでください',
  'master.luck': '幸運',
  'master.claim': '{count} 回分で交換',
  'master.short': 'マスターリセットが足りません',
  'master.ok': '完了！アイテムはインベントリにあります。',
  'master.bag': 'インベントリがいっぱいです。空きを作ってもう一度お試しください。',
  'master.failed': 'できませんでした。条件を確認し、他のウィンドウを閉じてもう一度お試しください。',
} satisfies Partial<Record<keyof typeof en, string>>;
