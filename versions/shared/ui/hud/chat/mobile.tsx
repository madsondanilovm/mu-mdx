import './mobile.less';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { observer } from 'mobx-react-lite';
import { runInAction } from 'mobx';
import { t } from '@/i18n';
import { AppState, UIState } from '@/controllers/interface/uiState';
import { MuWindows } from '@/controllers/interface/windowManager';
import { GameOptions } from '@/controllers/settings';
import { playUiSound, uiClick } from '@/controllers/sound/sfx';
import { Hero } from '@/modules/hero';
import { Social } from '@/modules/social/social';
import { serverSetting } from '@/modules/servers/serverManifest';
import { CHAT_FILTERS, CHAT_INPUT_MODES, CHAT_INPUT_PREFIX, chatInputBudget, joinCopiedRows, type ChatLine } from '@/modules/chat/chat';
import { matchChatCommands } from '@/modules/chat/chatCommands';
import { EmojiText } from '../../components/emoji_text';
import { MODE_KEYS, modernLineStyle, LineTag } from './modern';

/**
 * The chat on a phone (ours): a button with the last lines beside it, and a panel that opens at the
 * top so the phone's keyboard never covers it. The original's box opens with Enter, which a phone
 * does not have. Same log, same `Social.sendChat`.
 */

const PREVIEW_LINES = 3;
/** Text this size or more keeps iOS from zooming the page into the field (`mobile.less`). */
const EMOJI_SIZE = 18;

/** A message as the log had it before it cut it into rows. */
export function wholeMessages(lines: readonly ChatLine[]): { line: ChatLine; text: string }[] {
  const out: { line: ChatLine; rows: ChatLine[] }[] = [];
  for (const line of lines) {
    const last = out[out.length - 1];
    if (last && last.line.messageId === line.messageId) last.rows.push(line);
    else out.push({ line, rows: [line] });
  }
  return out.map(({ line, rows }) => ({ line, text: joinCopiedRows(rows) }));
}

/** What the keyboard leaves of the screen. */
function subscribeView(changed: () => void): () => void {
  const view = window.visualViewport;
  view?.addEventListener('resize', changed);
  view?.addEventListener('scroll', changed);
  window.addEventListener('resize', changed);
  return () => {
    view?.removeEventListener('resize', changed);
    view?.removeEventListener('scroll', changed);
    window.removeEventListener('resize', changed);
  };
}
const viewHeight = () => Math.round(window.visualViewport?.height ?? window.innerHeight);
const viewTop = () => Math.round(window.visualViewport?.offsetTop ?? 0);

const Message = observer(({ line, text, onName }: { line: ChatLine; text: string; onName?: (name: string) => void }) => (
  <p style={modernLineStyle(line)}>
    <LineTag line={line} />
    {line.sender && (onName ? <button type="button" onClick={uiClick(() => onName(line.sender!))}>{line.sender}</button> : <b>{line.sender}</b>)}
    {line.sender ? ': ' : ''}
    <EmojiText text={text} size={EMOJI_SIZE} />
  </p>
));

const Panel = observer(({ fieldRef }: { fieldRef: React.RefObject<HTMLInputElement> }) => {
  const [text, setText] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  /** At the newest line: it follows; scrolled back, it stays where it is. */
  const follows = useRef(true);
  const height = useSyncExternalStore(subscribeView, viewHeight);
  const top = useSyncExternalStore(subscribeView, viewTop);
  const messages = wholeMessages(Social.visibleChatLines);
  const mode = Social.chatInputMode;
  const discord = serverSetting('discordInvite');
  const commands = text.startsWith('/') && !text.includes(' ') ? matchChatCommands(text, Hero.isGameMaster).slice(0, 8) : [];
  const whispers = Social.whisperEnabled && Social.whisperTarget.length > 0;

  useLayoutEffect(() => {
    const list = listRef.current;
    if (list && follows.current) list.scrollTop = list.scrollHeight;
  }, [messages.length, height, Social.chatFilter]);

  const send = () => {
    if (!text.trim()) return;
    if (!Social.sendChat(text)) {
      playUiSound('error');
      return;
    }
    follows.current = true;
    setText('');
    fieldRef.current?.focus();
  };

  return (
    <section className="mobile-chat" role="dialog" aria-label={t('chat.log')} style={{ top, height }}>
      <header>
        {CHAT_FILTERS.map(filter => (
          <button key={filter.key} type="button" aria-pressed={Social.chatFilter === filter.key} onClick={uiClick(() => {
            follows.current = true;
            Social.setChatFilter(filter.key);
          })}>{t(filter.labelKey)}</button>
        ))}
        {discord && <button type="button" onClick={uiClick(() => window.open(discord, '_blank', 'noopener,noreferrer'))}>Discord</button>}
        <button type="button" className="mobile-chat-close" aria-label={t('common.close')} onClick={uiClick(() => Social.closeChatInput())}>×</button>
      </header>
      <div ref={listRef} className="mobile-chat-list" onScroll={event => {
        const list = event.currentTarget;
        follows.current = list.scrollHeight - list.scrollTop - list.clientHeight < 24;
      }}>
        {messages.map(({ line, text: said }) => (
          <Message key={line.id} line={line} text={said} onName={name => {
            Social.setWhisperTarget(name);
            fieldRef.current?.focus();
          }} />
        ))}
      </div>
      {commands.length > 0 && (
        <div className="mobile-chat-commands">
          {commands.map(command => <button key={command.name} type="button" onClick={() => {
            setText(command.usage ? `${command.name} ` : command.name);
            fieldRef.current?.focus();
          }}>{command.name}</button>)}
        </div>
      )}
      <form onSubmit={event => {
        event.preventDefault();
        send();
      }}>
        {whispers ? (
          <button type="button" className="is-whisper" onClick={uiClick(() => Social.setWhisperTarget(''))}>@{Social.whisperTarget} ×</button>
        ) : (
          <button type="button" className={`is-${mode}`} onClick={uiClick(() => runInAction(() => {
            Social.chatInputMode = CHAT_INPUT_MODES[(CHAT_INPUT_MODES.indexOf(mode) + 1) % CHAT_INPUT_MODES.length];
          }))}>{t(MODE_KEYS[mode])}</button>
        )}
        <input
          ref={fieldRef}
          type="text"
          enterKeyHint="send"
          autoComplete="off"
          autoCorrect="off"
          maxLength={chatInputBudget(whispers || text.startsWith('/') ? '' : CHAT_INPUT_PREFIX[mode])}
          aria-label={t('chat.send')}
          value={text}
          onChange={event => setText(event.target.value)}
          onKeyDown={event => event.stopPropagation()}
        />
        <button type="submit" className="is-send" disabled={!text.trim()}>{t('chat.send')}</button>
      </form>
    </section>
  );
});

export const MobileChat = observer(() => {
  const fieldRef = useRef<HTMLInputElement>(null);
  const open = Social.chatInputOpen;
  const last = Social.chatLines[Social.chatLines.length - 1]?.messageId ?? 0;
  const [seen, setSeen] = useState(last);
  useEffect(() => { if (open) setSeen(last); }, [open, last]);

  if (AppState.uiState !== UIState.World) return null;
  if (open) return <Panel fieldRef={fieldRef} />;
  const preview = Social.chatLogVisible ? wholeMessages(Social.visibleChatLines.slice(-PREVIEW_LINES * 3)).slice(-PREVIEW_LINES) : [];
  return (
    <div className="mobile-chat-closed" style={{ zIndex: 401 }}>
      {!MuWindows.isOpen('inventory') && (
        // iOS brings its keyboard up only for a field focused inside the tap itself.
        <button type="button" aria-label={t('chat.log')} onClick={uiClick(() => {
          flushSync(() => Social.openChatInput());
          fieldRef.current?.focus();
        })}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4.500h18v12H10l-5 4v-4H3zM7.500 9h9M7.500 12.500h6" /></svg>
          {seen < last && <i />}
        </button>
      )}
      <div className="mobile-chat-preview" style={{ opacity: GameOptions.chatTimestamps ? 1 : 0.95 }}>
        {preview.map(({ line, text }) => <Message key={line.id} line={line} text={text} />)}
      </div>
    </div>
  );
});
