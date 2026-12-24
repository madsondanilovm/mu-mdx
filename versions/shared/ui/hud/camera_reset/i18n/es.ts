/** Spanish text of the `camera_reset` HUD element. */

import type en from './en';

export default {
  'camera.reset': 'Restablecer cámara',
  'camera.firstPerson': 'Jugar en primera persona',
  'camera.firstPerson.leave': 'Salir de primera persona',
  'camera.walkKeys': '¿Activar caminar con WASD para jugar mejor en primera persona?',
  'camera.on': 'Sí',
  'camera.off': 'No',
  'camera.walkKeys.hint': 'Haz clic en el juego para mirar con el ratón. Esc suelta el cursor. Sin clic, A y D giran la vista.',
} satisfies Partial<Record<keyof typeof en, string>>;
