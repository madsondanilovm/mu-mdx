import type en from './en';

export default {
  'kit.title': 'スターターキット',
  'kit.intro': '最初のキャラクターへの MD Shop からの贈り物：クラス専用の基本エクセレント +0 セットと、武器、指輪、ペンダント。倉庫に直接届きます。',
  'kit.pick': '部位ごとにエクセレントオプションを 1 つ選んでください',
  'kit.weapon': '武器',
  'kit.armor': 'セット',
  'kit.shield': '盾',
  'kit.ring': '指輪',
  'kit.pendant': 'ペンダント',
  'kit.claim': '倉庫に送る',
  'kit.done': '完了！町の倉庫番に話しかけてキットを受け取ってください。',
  'kit.vault': '倉庫がいっぱいです。空きを作ってもう一度お試しください。',
  'kit.failed': 'できませんでした。他のウィンドウを閉じてもう一度お試しください。',
} satisfies Partial<Record<keyof typeof en, string>>;
