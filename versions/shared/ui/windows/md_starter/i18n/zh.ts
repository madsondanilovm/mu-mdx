import type en from './en';

export default {
  'kit.title': '新手礼包',
  'kit.intro': 'MD Shop 送给你第一个角色的礼物：你职业的基础卓越 +0 套装，附武器、戒指和项链。直接放入你的仓库。',
  'kit.pick': '为每个部位选择一条卓越属性',
  'kit.weapon': '武器',
  'kit.armor': '套装',
  'kit.shield': '盾牌',
  'kit.ring': '戒指',
  'kit.pendant': '项链',
  'kit.claim': '发送到我的仓库',
  'kit.done': '完成！请与城里的仓库管理员对话领取礼包。',
  'kit.vault': '仓库已满。请腾出空间后重试。',
  'kit.failed': '未能成功。请关闭其他窗口后重试。',
} satisfies Partial<Record<keyof typeof en, string>>;
