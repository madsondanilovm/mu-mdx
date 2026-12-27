/** Chinese text of the app shell (`src/app`). */

import type en from './en';

export default {
  'notify.wsError': 'WebSocket 连接错误',
  'notify.connectionLost': '与服务器的连接已断开',
  'notify.serverListLost': '与服务器列表的连接已断开',
  'notify.helperStarted': '自动挂机已启动',
  'notify.helperStopped': '自动挂机已停止',
  'notify.helperSafeZone': '安全区内无法启动自动挂机',
  'notify.helperCost': '自动挂机已消耗 {total} 金币',
  'notify.zenCap': '携带的金币不能超过 2,000,000,000',
  'notify.cannotSell': '这件物品无法出售',
  'notify.merchantRefuses': '商人不收这件物品',
  'notify.learnedSkill': '你学会了 {name}',
  'notify.storageOpen': '仓库打开时无法使用物品',
  'notify.upgradeNeedsServer': '强化需要连接服务器',
  'notify.noAnswerRestored': '服务器没有响应 - 物品已还原',
  'notify.cannotBuy': '你无法购买这件物品',
  'notify.updateAvailable': '有新版本：回到服务器列表后页面会重新加载。',
  'update.title': '已断开连接以更新游戏',
  'update.needed': '需要更新',
  'update.text': '新版本已准备好。点击更新并返回游戏。',
  'update.waiting': '正在安装更新，大约需要两分钟，准备好后按钮会亮起。',
  'update.button': '更新游戏',
  'update.soon': '游戏将在{seconds}秒后更新。你将断开连接，角色已保存。',
} satisfies Partial<Record<keyof typeof en, string>>;
