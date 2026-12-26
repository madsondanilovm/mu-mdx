import type en from './en';

export default {
  'master.saved': 'Master Resets acumulados',
  'master.total': 'Hechos en total: {count}',
  'master.need': 'Cada 50 resets valen 1 Master Reset. El próximo pide {resets} resets en total, nivel {level}, {zen} de zen y estar sin PK. Vuelves al nivel 1, pero conservas tus resets, puntos, objetos, magias, clase y Master Level.',
  'master.now': 'Tus resets: {resets} de {max}',
  'master.do': 'Hacer el Master Reset',
  'master.sure': '¿Seguro? No hay vuelta atrás.',
  'master.price': 'Cada opción cuesta 1, 2 o 3 Master Resets, según la fuerza del objeto, con 3 opciones como máximo. La suerte cuenta como opción.',
  'master.power': 'Cada Master Reset hecho, gastado o no, hace al personaje un 1% más fuerte para siempre en daño, vida y escudo, hasta el 50%. Tu bono ahora: {count}%.',
  'master.gate': 'En el MD Shop, las mejores piezas +10 ~ +13, las excelentes y las alas de nivel 2 solo se venden por monedas a quien ya hizo de 1 a 3 Master Resets.',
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
