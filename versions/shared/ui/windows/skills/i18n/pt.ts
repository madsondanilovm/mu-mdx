/** Portuguese text of the `skills` window. */

import type en from './en';

export default {
  'skills.master': 'Mestre',
  'skills.levelShort': 'Nv {level}',
  'skills.masterLevelShort': 'Mestre Nv {level}',
} satisfies Partial<Record<keyof typeof en, string>>;
