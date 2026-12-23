/** Spanish text of no single owner: shared by many (`common.*`, language names). */

import type en from './en';

export default {
  'pvp.enterNotice': 'Área PvP: al matar aquí no recibirás PK.',
  'mobile.walk': 'Caminar',
  'mobile.rotate': 'Gira el teléfono para jugar en horizontal.',
  'mobile.fullscreen': 'Activar pantalla completa horizontal',
  'mobile.playUpright': 'Jugar en vertical igualmente',
  'mobile.attack': 'Atacar al monstruo más cercano',
  'loading.word': 'Cargando...',
  'common.ok': 'Aceptar',
  'common.cancel': 'Cancelar',
  'common.close': 'Cerrar',
  'common.none': 'Ninguna',
  'common.create': 'Crear',
  'common.creating': 'Creando...',
  'common.send': 'Enviar',
  'common.sending': 'Enviando...',
  'common.loading': 'Cargando...',
  'common.warning': 'Aviso',
  'common.level': 'Nivel',
  'common.offline': 'Desconectado',
  'common.off': 'No',
  'common.zen': 'Zen',
  'common.notEnoughZen': 'No tienes suficiente Zen',
  'options.quality.classic': 'Clásica',
  'options.quality.enhanced': 'Mejorada',

} satisfies Partial<Record<keyof typeof en, string>>;
