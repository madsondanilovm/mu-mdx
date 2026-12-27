import type en from './en';

export default {
  'arena.title': "PvP-Arena",
  'arena.month': "Rangliste des Monats",
  'arena.enter': "Zur Arena",
  'arena.inside': "Jetzt in der Stadt: {count}",
  'arena.empty': "Diesen Monat hat noch niemand gewonnen. Der Thron ist leer.",
  'arena.champion': "Champion des letzten Monats: {name}",
  'arena.rules': "Kämpfe im Sand: kein PK und nichts zu verlieren. Die Tribünen sind sicher. Ein stärkerer Gegner bringt mehr Punkte, immer derselbe bald keine mehr.",
  'arena.record': "{wins} Siege, {losses} Niederlagen, beste Serie {best}",
  'arena.busy': "Du kannst jetzt nicht in die Arena.",
  'arena.win': "{winner} hat {loser} besiegt (+{points})",
  'arena.spree': "{name} ist nicht zu stoppen: {count} in Folge!",
  'arena.king': "{name} ist der neue König der Arena!",
} satisfies Partial<Record<keyof typeof en, string>>;
