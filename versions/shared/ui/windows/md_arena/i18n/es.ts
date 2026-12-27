import type en from './en';

export default {
  'arena.title': "Arena PvP",
  'arena.month': "Clasificación del mes",
  'arena.enter': "Ir a la Arena",
  'arena.inside': "En la ciudad ahora: {count}",
  'arena.empty': "Nadie ha ganado este mes. El trono está vacío.",
  'arena.champion': "Campeón del mes pasado: {name}",
  'arena.rules': "Lucha en la arena: sin PK y sin perder nada. Las gradas son seguras. Vencer a un rival más fuerte da más puntos, y vencer siempre al mismo pronto no da ninguno.",
  'arena.record': "{wins} victorias, {losses} derrotas, mejor racha {best}",
  'arena.busy': "Ahora no puedes ir a la Arena.",
  'arena.win': "{winner} derrotó a {loser} (+{points})",
  'arena.spree': "¡{name} es imparable: {count} seguidas!",
  'arena.king': "¡{name} es el nuevo Rey de la Arena!",
} satisfies Partial<Record<keyof typeof en, string>>;
