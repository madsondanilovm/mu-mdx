import { defineModule } from '../module';
import { installChatTranslation } from './chatTranslation';

// The chat log, party and guild state (`Social`) every module writes to; its packets are the chat,
// party, guild and guild_war nets. It installs the automatic chat translation.
export default defineModule({
  id: 'social',
  core: true,
  install: installChatTranslation,
});
