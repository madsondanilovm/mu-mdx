import type en from './en';

export default {
  'arena.title': "Arène PvP",
  'arena.month': "Classement du mois",
  'arena.enter': "Aller à l’Arène",
  'arena.inside': "Dans la cité : {count}",
  'arena.empty': "Personne n’a encore gagné ce mois-ci. Le trône est vide.",
  'arena.champion': "Champion du mois dernier : {name}",
  'arena.rules': "Combattez sur le sable : pas de PK et rien à perdre. Les gradins sont sûrs. Battre un rival plus fort rapporte plus de points, et battre toujours le même ne rapporte vite plus rien.",
  'arena.record': "{wins} victoires, {losses} défaites, meilleure série {best}",
  'arena.busy': "Vous ne pouvez pas aller à l’Arène maintenant.",
  'arena.win': "{winner} a vaincu {loser} (+{points})",
  'arena.spree': "{name} est inarrêtable : {count} d’affilée !",
  'arena.king': "{name} est le nouveau Roi de l’Arène !",
} satisfies Partial<Record<keyof typeof en, string>>;
