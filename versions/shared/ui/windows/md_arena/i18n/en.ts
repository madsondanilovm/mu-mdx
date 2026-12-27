/** English text of the `md_arena` window. */

const en = {
  'arena.title': "PvP Arena",
  'arena.month': "This month's ranking",
  'arena.enter': "Go to the Arena",
  'arena.inside': "In the city now: {count}",
  'arena.empty': "Nobody has won this month. The throne is empty.",
  'arena.champion': "Last month's champion: {name}",
  'arena.rules': "Fight on the sand: no PK and nothing lost. The stands are safe. Beating a stronger rival gives more points, and beating the same one over and over soon gives none.",
  'arena.record': "{wins} wins, {losses} losses, best streak {best}",
  'arena.busy': "You cannot go to the Arena now.",
  'arena.win': "{winner} defeated {loser} (+{points})",
  'arena.spree': "{name} is unstoppable: {count} in a row!",
  'arena.king': "{name} is the new King of the Arena!",
};

export default en;

declare module '@/i18n' {
  interface TextOwners {
    'versions/shared/ui/windows/md_arena': typeof en;
  }
}
