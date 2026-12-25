import type en from './en';

export default {
  'master.saved': '貯まったマスターリセット',
  'master.total': '合計回数：{count}',
  'master.need': 'リセット {resets} 回、レベル {level}、{zen} ゼン、PK なしが必要です。リセット回数、レベル、ポイントは最初に戻ります。アイテム、魔法、クラス、マスターレベルは残ります。',
  'master.now': 'あなたのリセット：{resets} / {max}',
  'master.do': 'マスターリセットをする',
  'master.sure': '本当によろしいですか？元に戻せません。',
  'master.price': 'マスターリセット 1 回 = オプション 1 個付きの好きなアイテム 1 個、2 回 = 2 個付き、3 回 = 3 個付き（最大）。幸運もオプションに数えます。',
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
