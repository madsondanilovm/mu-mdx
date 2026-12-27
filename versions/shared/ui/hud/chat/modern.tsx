import { useState, type CSSProperties, type ReactNode } from 'react';
import { observer } from 'mobx-react-lite';
import { runInAction } from 'mobx';
import { t, type TextKey } from '@/i18n';
import { uiClick } from '@/controllers/sound/sfx';
import { GameOptions, setGameOption } from '@/controllers/settings';
import { Social } from '@/modules/social/social';
import { Messenger } from '@/modules/friends/messenger';
import { serverSetting } from '@/modules/servers/serverManifest';
import { CHAT_FILTERS, CHAT_INPUT_MODES, ChatLineType, type ChatInputMode, type ChatLine } from '@/modules/chat/chat';

/** MU MDx's chat panel (`mdxHud`, never on touch): one dark plate with tabs, log and the writing bar. Same log, same input. */

export const PANEL_WIDTH = 330;
export const BAR_HEIGHT = 30;
const TABS_HEIGHT = 24;
const LOG_EDGE = 4;

/** Where the input's own boxes go on the bar. */
export const MODERN_WHISPER: CSSProperties = { left: 86, top: 6, width: 58, height: 18 };
export const MODERN_FIELD: CSSProperties = { left: 148, top: 6, width: 132, height: 18 };
export const MODERN_EMOJI = { left: 282, top: 7, width: 16, height: 16 };

export const MODE_KEYS: Record<ChatInputMode, TextKey> = { normal: 'chat.normal', party: 'chat.party', guild: 'chat.guild', gens: 'chat.gens' };

/** Colours on the plate: no box behind a line, its kind is told by the tag. */
const LINE_COLOR: Partial<Record<ChatLineType, string>> = {
  [ChatLineType.Whisper]: '#ffcf5e',
  [ChatLineType.System]: '#e9d3a2',
  [ChatLineType.Error]: '#ff8d7d',
  [ChatLineType.Party]: '#7fd8ff',
  [ChatLineType.Guild]: '#86f0b4',
  [ChatLineType.Union]: '#e6e27a',
  [ChatLineType.GM]: '#ffd36b',
};
const TAGS: Partial<Record<ChatLineType, [TextKey, string]>> = {
  [ChatLineType.Whisper]: ['chat.tag.whisper', 'whisper'],
  [ChatLineType.System]: ['chat.tag.notice', 'notice'],
  [ChatLineType.Error]: ['chat.tag.notice', 'error'],
  [ChatLineType.Party]: ['chat.party', 'party'],
  [ChatLineType.Guild]: ['chat.guild', 'guild'],
  [ChatLineType.Union]: ['chat.guild', 'guild'],
};
const STYLES = new Map<ChatLineType, CSSProperties>();

export function modernLineStyle(line: ChatLine): CSSProperties {
  let style = STYLES.get(line.type);
  if (!style) STYLES.set(line.type, (style = { color: LINE_COLOR[line.type] ?? '#efe6d6' }));
  return style;
}

export const LineTag = ({ line }: { line: ChatLine }) => {
  const tag = TAGS[line.type];
  if (!tag || line.continued) return null;
  return <span className={`chat-tag is-${tag[1]}`}>[{t(tag[0])}] </span>;
};

/** Tab icons, 16x16 strokes; "all" is a word. */
const TAB_ICONS: Record<string, string> = {
  normal: 'M2 3h12v8H7l-3 3v-3H2z',
  party: 'M6 7a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M1.500 14c0-4 2-5 4.500-5s4.500 1 4.500 5M11 7a2 2 0 1 0-.500-4M12 9c2 .500 2.500 2 2.500 5',
  guild: 'M8 1.500 13.500 3v5c0 3.500-3 5.500-5.500 6.500C5.500 13.500 2.500 11.500 2.500 8V3z',
  system: 'M8 14.500A6.500 6.500 0 1 0 8 1.500a6.500 6.500 0 0 0 0 13M8 7v4M8 4.600v.400',
};
const Glyph = ({ path }: { path: string }) => <svg viewBox="0 0 16 16" aria-hidden="true"><path d={path} /></svg>;
/** A speech bubble with two eyes: ours, for the button that opens the game's Discord. */
const DISCORD = 'M2 3.500h12v8.500H9l-3 2.500V12H2zM5.800 7v1.500M10.200 7v1.500';
const LETTER = 'M1.500 3.500h13v9h-13zM1.500 4 8 9l6.500-5';
const GEAR = 'M8 10.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M8 1.500v2M8 12.500v2M1.500 8h2M12.500 8h2M3.400 3.400l1.400 1.400M11.200 11.200l1.400 1.400M12.600 3.400l-1.400 1.400M4.800 11.200l-1.400 1.400';

const Settings = observer(() => (
  <div className="chat-settings">
    <button type="button" aria-pressed={Social.showSystemMessages} onClick={uiClick(() => Social.toggle('showSystemMessages'))}>{t('chat.system')}</button>
    <button type="button" aria-pressed={GameOptions.chatTranslate} onClick={uiClick(() => setGameOption('chatTranslate', !GameOptions.chatTranslate))}>{t('options.chatTranslate')}</button>
    <button type="button" aria-pressed={Social.blockWhisper} onClick={uiClick(() => Social.toggle('blockWhisper'))}>{t('chat.blockWhisper')}</button>
    <button type="button" onClick={uiClick(() => Social.cycleChatLogSize())}>{t('chat.size')} · {Social.chatLogLines}</button>
    <button type="button" onClick={uiClick(() => Social.cycleChatLogAlpha())}>{t('chat.alpha')} · {Math.round(Social.chatLogAlpha * 100)}%</button>
  </div>
));

/** The plate behind log and bar, with the tabs on its top edge. */
export const ModernPanel = observer(({ logHeight }: { logHeight: number }) => {
  const [settings, setSettings] = useState(false);
  const shown = Social.chatLogVisible;
  const discord = serverSetting('discordInvite');
  return (
    <div className="chat-panel" style={{ width: PANEL_WIDTH, height: BAR_HEIGHT + (shown ? logHeight + TABS_HEIGHT + LOG_EDGE : 0), backgroundColor: `rgba(14,11,8,${Math.max(0.35, Social.chatLogAlpha)})` }}>
      {shown && (
        <div className="chat-panel-tabs" style={{ height: TABS_HEIGHT }}>
          {CHAT_FILTERS.map(filter => (
            <button key={filter.key} type="button" title={t(filter.labelKey)} aria-pressed={Social.chatFilter === filter.key}
              onClick={uiClick(() => Social.setChatFilter(filter.key))}>
              {TAB_ICONS[filter.key] ? <Glyph path={TAB_ICONS[filter.key]} /> : t(filter.labelKey)}
            </button>
          ))}
          {discord && <button type="button" className="is-discord" title="Discord" onClick={uiClick(() => window.open(discord, '_blank', 'noopener,noreferrer'))}><Glyph path={DISCORD} />Discord</button>}
          <i />
          <button type="button" title={t('chat.options')} aria-pressed={settings} onClick={uiClick(() => setSettings(!settings))}><Glyph path={GEAR} /></button>
          <button type="button" title={t('chat.log')} onClick={uiClick(() => { setSettings(false); Social.toggle('chatLogVisible'); })}><Glyph path="m3 6 5 5 5-5" /></button>
        </div>
      )}
      {shown && settings && <Settings />}
      {!shown && <button type="button" className="chat-panel-open" title={t('chat.log')} onClick={uiClick(() => Social.toggle('chatLogVisible'))}><Glyph path="m3 10 5-5 5 5" /></button>}
    </div>
  );
});

const next = (mode: ChatInputMode): ChatInputMode => CHAT_INPUT_MODES[(CHAT_INPUT_MODES.indexOf(mode) + 1) % CHAT_INPUT_MODES.length];

/** The writing bar's plate: channel, letters and send. The input lays its boxes over it; closed, it invites to write. */
export const ModernBar = observer(({ onSend, children }: { onSend?: () => void; children?: ReactNode }) => {
  const mode = Social.chatInputMode;
  const letters = Messenger.unreadLetters;
  const keepFocus = (event: React.MouseEvent) => event.preventDefault();
  return (
    <div className={`chat-bar${onSend ? ' is-open' : ''}`} style={{ width: PANEL_WIDTH, height: BAR_HEIGHT }}>
      <button type="button" className={`chat-channel is-${mode}`} title="Tab" onMouseDown={keepFocus}
        onClick={uiClick(() => runInAction(() => { Social.chatInputMode = next(mode); }))}>{t(MODE_KEYS[mode])}</button>
      <button type="button" className={`chat-letters${letters ? ' has-new' : ''}`} title={t('chat.letters')} onMouseDown={keepFocus}
        onClick={uiClick(() => Messenger.toggleWindow())}><Glyph path={LETTER} />{letters > 0 && <b>{letters}</b>}</button>
      {children ?? <button type="button" className="chat-invite" onClick={uiClick(() => Social.openChatInput())}>{t('chat.invite')}</button>}
      <button type="button" className="chat-send" title={t('chat.send')} onMouseDown={keepFocus}
        onClick={uiClick(() => (onSend ? onSend() : Social.openChatInput()))}><Glyph path="M2 8 14 2l-4 12-3-5zM7 9l7-7" /></button>
    </div>
  );
});
