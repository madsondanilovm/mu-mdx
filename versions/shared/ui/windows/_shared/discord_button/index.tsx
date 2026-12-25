import './style.less';
import { observer } from 'mobx-react-lite';
import { uiClick } from '@/controllers/sound/sfx';
import { serverSetting } from '@/modules/servers/serverManifest';

/** Opens the game's Discord in another tab; nothing where the world names none (`server.json` `discordInvite`). */
export const DiscordButton = observer(() => {
  const invite = serverSetting('discordInvite');
  if (!invite) return null;
  return <button type="button" className="mdx-discord" onClick={uiClick(() => window.open(invite, '_blank', 'noopener,noreferrer'))}>Discord</button>;
});
