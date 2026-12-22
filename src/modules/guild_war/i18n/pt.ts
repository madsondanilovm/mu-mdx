/** Portuguese text of the `guild_war` module. */

import type en from './en';

export default {
  'guild.warNotFound': 'Essa guilda não existe.',
  'guild.warRequestSent':
    'O pedido de guerra foi enviado ao mestre da guilda.',
  'guild.warMasterOffline': 'Esse mestre de guilda não está online.',
  'guild.warNotInGuild': 'Você não pertence a nenhuma guilda.',
  'guild.warRequestFailed': 'O pedido de guerra falhou.',
  'guild.warOnlyMaster': 'Só o mestre da guilda pode declarar guerra.',
  'guild.warAlready': 'Sua guilda já está em guerra.',
  'guild.soccerStarted': 'O Battle Soccer contra {name} começou.',
  'guild.warStarted': 'A guerra de guildas contra {name} começou.',
  'guild.warWon': 'Sua guilda venceu a guerra.',
  'guild.warLost': 'Sua guilda perdeu a guerra.',
  'guild.warCancelled': 'A guerra de guildas foi cancelada.',
  'guild.warCancelledByOther': 'O outro mestre de guilda cancelou a guerra.',
  'guild.warEnded': 'A guerra de guildas terminou.',
  'guild.relFailed': 'Falhou',
  'guild.relNotFound': 'Essa guilda não existe.',
  'guild.relNoAuthorization': 'Você não tem permissão para fazer isso.',
  'guild.relAlreadyAlliance': 'Já pertence a uma aliança de guildas',
  'guild.relAlreadyHostile': 'As duas guildas já são rivais.',
  'guild.relAllianceExists': 'Essa guilda já tem uma aliança.',
  'guild.relHostileExists': 'Essa guilda já é rival de outra.',
  'guild.relNoAlliance': 'Não há aliança para deixar.',
  'guild.relNoHostility': 'Não há rivalidade para encerrar.',
  'guild.relNotAllianceMaster': 'Não é mestre da aliança de guildas',
  'guild.relNotRival': 'Essa guilda não é sua rival.',
  'guild.relIncomplete':
    'Requisitos incompletos para criar uma aliança de guildas',
  'guild.relAllianceFull': 'A aliança está cheia.',
  'guild.relCancelled': 'O pedido foi cancelado.',
  'guild.allianceFormed': 'A aliança de guildas foi formada.',
  'guild.allianceDissolved': 'A aliança de guildas foi dissolvida.',
  'guild.nowHostile': 'As guildas agora são rivais.',
  'guild.hostilityEnded': 'A rivalidade terminou.',
  'guild.allianceRemoved': 'A guilda foi removida da aliança.',
  'guild.allianceRemoveFailed':
    'Não foi possível remover essa guilda da aliança.',
} satisfies Partial<Record<keyof typeof en, string>>;
