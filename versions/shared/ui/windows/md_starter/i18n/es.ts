import type en from './en';

export default {
  'kit.title': 'Kit inicial',
  'kit.intro': 'Un regalo del MD Shop para tu primer personaje: un set básico excelente +0 de tu clase, con arma, anillo y colgante. Va directo a tu baúl.',
  'kit.pick': 'Elige una opción excelente para cada parte',
  'kit.weapon': 'Arma',
  'kit.armor': 'Set',
  'kit.shield': 'Escudo',
  'kit.ring': 'Anillo',
  'kit.pendant': 'Colgante',
  'kit.claim': 'Enviar a mi baúl',
  'kit.done': '¡Listo! Habla con el guardián del baúl en la ciudad para recoger tu kit.',
  'kit.vault': 'Tu baúl está lleno. Libera espacio e inténtalo de nuevo.',
  'kit.failed': 'No funcionó. Cierra las demás ventanas e inténtalo de nuevo.',
} satisfies Partial<Record<keyof typeof en, string>>;
