/** Portuguese text of the `guild` module. */

import type en from './en';

export default {
  'guild.memberLeft': '{name} saiu da guilda.',
  'guild.youLeft': 'Você saiu da guilda.',
  'guild.disbanded': 'A guilda foi dissolvida.',
  'guild.memberRemoved': 'O membro foi removido da guilda.',
  'guild.onlyMasterRemoves': 'Só o mestre da guilda pode remover membros.',
  'guild.wrongPassword': 'A senha que você digitou está incorreta.',
  'guild.created': 'A guilda foi criada.',
  'guild.nameTaken': 'Esse nome de guilda já está em uso.',
  'guild.createFailed': 'Não foi possível criar a guilda.',
  'guild.joinRefused': 'O mestre da guilda recusou seu pedido.',
  'guild.joined': 'Você entrou na guilda.',
  'guild.isFull': 'A guilda está cheia.',
  'guild.masterUnavailable': 'O mestre da guilda não está disponível.',
  'guild.masterBusy': 'O mestre da guilda está ocupado. Tente mais tarde.',
  'guild.needLevel6':
    'Você precisa de pelo menos nível 6 para entrar em uma guilda.',
} satisfies Partial<Record<keyof typeof en, string>>;
