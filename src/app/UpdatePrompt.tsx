import { observer } from 'mobx-react-lite';
import { createPortal } from 'react-dom';
import { useEffect } from 'react';
import { runInAction } from 'mobx';
import { i18n } from '@/i18n';
import { applyUpdate, updateNotice } from './buildCheck';
import './updatePrompt.less';

const labels = {
  pt: ['Atualizar o jogo', 'Uma nova versão está disponível.', 'Atualizar agora', 'Mais tarde', 'A atualização recarrega a página e encerra a sessão atual.'],
  en: ['Update game', 'A new version is available.', 'Update now', 'Later', 'Updating reloads the page and ends the current session.'],
  es: ['Actualizar el juego', 'Hay una nueva versión disponible.', 'Actualizar ahora', 'Más tarde', 'La actualización recarga la página y termina la sesión actual.'],
} as const;

export const UpdatePrompt = observer(() => {
  const lang = i18n.current.code.split('-')[0] as keyof typeof labels;
  const [title, intro, accept, later, warning] = labels[lang] ?? labels.en;
  const notes = updateNotice.notes[lang] ?? updateNotice.notes.en ?? [];
  const showing = !!updateNotice.build && updateNotice.dismissed !== updateNotice.build;
  useEffect(() => {
    if (showing && document.pointerLockElement) document.exitPointerLock();
  }, [showing]);
  if (!updateNotice.build || updateNotice.dismissed === updateNotice.build) return null;
  return createPortal(<aside className="mdx-update" role="region" aria-label={title}>
    <strong>{title}</strong><p>{intro}</p>
    {!!notes.length && <ul>{notes.map(note => <li key={note}>{note}</li>)}</ul>}
    <small>{warning}</small>
    <div><button type="button" onClick={applyUpdate}>{accept}</button>
      <button type="button" onClick={() => runInAction(() => { updateNotice.dismissed = updateNotice.build; })}>{later}</button></div>
  </aside>, document.body);
});
