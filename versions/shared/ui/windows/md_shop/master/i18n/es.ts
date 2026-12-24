import type en from './en';

export default {
  'master.saved': 'Master Resets acumulados',
  'master.total': 'Hechos en total: {count}',
  'master.need': 'Pide {resets} resets, nivel {level}, {zen} de zen y no tener PK. Tus resets, nivel y puntos vuelven al inicio. Conservas objetos, magias, clase y Master Level.',
  'master.now': 'Tus resets: {resets} de {max}',
  'master.do': 'Hacer el Master Reset',
  'master.sure': '¿Seguro? No hay vuelta atrás.',
  'master.price': '1 Master Reset = 1 objeto a tu elección con 1 opción, 2 = 2 opciones, 3 = 3 opciones (el máximo). La suerte cuenta como opción.',
  'master.wings': 'Las alas de nivel 3 cuestan {count} Master Resets, con hasta 3 opciones.',
  'master.item': 'Armas, armaduras, escudos y alas vienen a +15; anillos y colgantes a +4.',
  'master.pick': 'Elige un objeto y sus opciones',
  'master.luck': 'Suerte',
  'master.claim': 'Canjear por {count}',
  'master.short': 'Te faltan Master Resets',
  'master.ok': '¡Listo! El objeto está en tu inventario.',
  'master.bag': 'Tu inventario está lleno. Libera espacio e inténtalo de nuevo.',
  'master.failed': 'No funcionó. Revisa los requisitos, cierra las demás ventanas e inténtalo de nuevo.',
} satisfies Partial<Record<keyof typeof en, string>>;
