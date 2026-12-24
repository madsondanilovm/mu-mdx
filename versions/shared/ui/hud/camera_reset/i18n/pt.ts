/** Portuguese text of the `camera_reset` HUD element. */

import type en from './en';

export default {
  'camera.reset': 'Redefinir câmera',
  'camera.firstPerson': 'Jogar em primeira pessoa',
  'camera.firstPerson.leave': 'Sair da primeira pessoa',
  'camera.walkKeys': 'Habilitar andar WASD para melhorar jogabilidade em primeira pessoa?',
  'camera.on': 'Sim',
  'camera.off': 'Não',
  'camera.walkKeys.hint': 'Clique no jogo para olhar com o mouse. Esc solta o cursor. Sem clicar, A e D giram a visão.',
} satisfies Partial<Record<keyof typeof en, string>>;
