/** Portuguese text of the app shell (`src/app`). */

import type en from './en';

export default {
  'notify.wsError': 'Erro de conexão WebSocket',
  'notify.connectionLost': 'A conexão com o servidor foi perdida',
  'notify.serverListLost': 'A conexão com a lista de servidores foi perdida',
  'notify.helperStarted': 'Ajudante MU iniciado',
  'notify.helperStopped': 'Ajudante MU parado',
  'notify.helperSafeZone': 'O Ajudante MU não pode começar numa zona segura',
  'notify.helperCost': 'O Ajudante MU gastou {total} Zen',
  'notify.zenCap': 'Você não pode carregar mais de 2.000.000.000 de Zen',
  'notify.cannotSell': 'Este item não pode ser vendido',
  'notify.merchantRefuses': 'O mercador não quer esse item',
  'notify.learnedSkill': 'Você aprendeu {name}',
  'notify.storageOpen': 'Você não pode usar itens com o baú aberto',
  'notify.upgradeNeedsServer': 'O aprimoramento precisa de um servidor',
  'notify.noAnswerRestored': 'O servidor não respondeu - item restaurado',
  'notify.cannotBuy': 'Você não pode comprar esse item',
  'notify.updateAvailable': 'Há uma versão nova: a página recarrega quando você voltar à lista de servidores.',
  'update.title': 'Desconectado para atualizar o jogo',
  'update.needed': 'Atualização necessária',
  'update.text': 'A nova versão está pronta. Clique para atualizar e voltar ao jogo.',
  'update.waiting': 'A atualização está sendo instalada. Leva cerca de dois minutos, e o botão acende quando estiver pronta.',
  'update.button': 'Atualizar o jogo',
  'update.soon': 'Atualização do jogo em {seconds} segundos. Você será desconectado; seu personagem fica salvo.',
} satisfies Partial<Record<keyof typeof en, string>>;
