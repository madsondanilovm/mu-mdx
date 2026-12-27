import { observable, runInAction } from 'mobx';
import { t } from '@/i18n';
import { EventBus } from '@/core/eventBus';
import { ServerMessagePacket } from '@versions/shared/packets/ServerToClientPackets';
import { Notices } from '../modules/chat/notices';
import { Session } from '../modules/session';
import { SessionResume } from '../modules/session/sessionResume';

/**
 * The game stops for an update: the server says so a minute before and at the moment itself
 * (`install/cli/announce.ts`), and the page is locked until the player takes the new version.
 */
export const updateLock = observable({ since: 0 });

/** After OpenMU's nine zeros. */
const SAID = /^0*\[MDX-UPDATE (\d+)\]/;

/** A notice of the server's which is ours to act on, not to show as it is. */
export function onUpdateNotice(text: string): boolean {
  const seconds = SAID.exec(text)?.[1];
  if (seconds === undefined) return false;
  if (Number(seconds) > 0) Notices.create(t('update.soon', { seconds }));
  else lockForUpdate();
  return true;
}

export function listenForUpdates(): void {
  EventBus.on('ServerMessage', packet => { onUpdateNotice(new ServerMessagePacket(packet).Message); });
}

export function lockForUpdate(): void {
  if (updateLock.since) return;
  runInAction(() => { updateLock.since = Date.now(); });
  SessionResume.forget();
  Session.disconnectFromGameServer();
  Session.disconnectFromConnectServer();
}
