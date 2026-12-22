/**
 * Portuguese (Brazilian wording, `pt-BR` first among the aliases - that is
 * where most of MU's Portuguese-speaking players are). Class, event,
 * item and skill names are Portuguese too; Zen, PK, GM and the like stay.
 */

import type { LanguageLayer } from './layer';
import { PORTUGUESE_PACK_REPAIRS } from './packRepairs';
import { PORTUGUESE_DIALOG_PAGES } from './dialogPages';
import { PORTUGUESE_ITEM_NAMES } from './itemNames';
import { portugueseMasterInfo, portugueseSkillName } from './portuguese_skills';

export const portugueseLayer: LanguageLayer = {
  name: 'portuguese',
  code: 'pt',
  aliases: ['pt-BR', 'pt-PT'],
  label: 'Português (Brasil)',
  region: 'BR',
  // Webzen's own Portuguese tables: quest names and NPC dialogue, the warp
  // list, the master-skill tooltips (`Data/Local/Por/`).
  dataPack: {
    folder: 'Por',
    suffix: 'por',
    encoding: 'windows-1252',
    repairs: PORTUGUESE_PACK_REPAIRS,
    itemNames: PORTUGUESE_ITEM_NAMES,
    skillName: portugueseSkillName,
    masterInfo: portugueseMasterInfo,
    dialogPages: PORTUGUESE_DIALOG_PAGES,
  },
};
