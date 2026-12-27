import { useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { createPortal } from 'react-dom';
import { i18n, t } from '@/i18n';
import { applyUpdate, updateNotice } from './buildCheck';
import { updateLock } from './updateLock';
import './updatePrompt.less';

/** Over everything and not to be closed: the game is disconnected, and only the new version goes on. */
export const UpdatePrompt = observer(() => {
  const locked = updateLock.since > 0;
  useEffect(() => {
    if (!locked) return;
    if (document.pointerLockElement) document.exitPointerLock();
    (document.activeElement as HTMLElement | null)?.blur();
    const swallow = (e: KeyboardEvent) => { if (!(e.target as Element).closest?.('.mdx-update')) { e.stopImmediatePropagation(); e.preventDefault(); } };
    window.addEventListener('keydown', swallow, true);
    return () => window.removeEventListener('keydown', swallow, true);
  }, [locked]);
  if (!locked) return null;
  const notes = updateNotice.notes[i18n.current.code.split('-')[0]] ?? [];
  return createPortal(<div className="mdx-update" role="alertdialog" aria-modal="true" aria-labelledby="mdx-update-title">
    <section>
      <strong id="mdx-update-title">{t('update.title')}</strong>
      <b>{t('update.needed')}</b>
      <p>{t(updateNotice.ready ? 'update.text' : 'update.waiting')}</p>
      {!!notes.length && <ul>{notes.map(note => <li key={note}>{note}</li>)}</ul>}
      <button type="button" disabled={!updateNotice.ready} onClick={applyUpdate}>{t('update.button')}</button>
    </section>
  </div>, document.body);
});
