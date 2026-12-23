import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { observer } from 'mobx-react-lite';
import { i18n } from '@/i18n';
import { startVoice, stopVoice, voiceState, resumeVoiceAudio } from '@/modules/mdx_voice/voice';
import './voiceControl.less';

const copy = {
  pt: ['Voz', 'Ativar conversa por voz?', 'Seu áudio será enviado a jogadores próximos que também aceitaram. A conexão compartilha seu IP com os participantes e usa o serviço STUN do Google. Você pode desligar a qualquer momento.', 'Ativar microfone', 'Cancelar', 'Desligar microfone', 'Não foi possível acessar o microfone.', 'A sala de voz está cheia.', 'Habilitar áudio recebido'],
  en: ['Voice', 'Enable voice chat?', 'Your audio is sent to nearby players who also opted in. The connection shares your IP with peers and uses Google’s STUN service. You can turn it off at any time.', 'Enable microphone', 'Cancel', 'Mute microphone', 'Microphone access failed.', 'Voice is full.', 'Enable incoming audio'],
  es: ['Voz', '¿Activar el chat de voz?', 'Tu audio se envía a jugadores cercanos que también aceptaron. La conexión comparte tu IP con ellos y usa el servicio STUN de Google. Puedes desactivarlo cuando quieras.', 'Activar micrófono', 'Cancelar', 'Desactivar micrófono', 'No se pudo acceder al micrófono.', 'La sala de voz está llena.', 'Activar audio recibido'],
} as const;

export const VoiceControl = observer(() => {
  const [open, setOpen] = useState(false);
  const lang = i18n.current.code.split('-')[0] as keyof typeof copy;
  const c = copy[lang] ?? copy.en;
  useEffect(() => { if (voiceState.ready) setOpen(false); }, [voiceState.ready]);
  return <span className="mdx-voice-control" onPointerDown={e => e.stopPropagation()} onClick={e => e.stopPropagation()}>
    <button type="button" aria-label={voiceState.on ? c[5] : c[0]} aria-pressed={voiceState.on}
      onClick={() => voiceState.on ? stopVoice() : setOpen(true)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11v1a6 6 0 0 0 12 0v-1M12 18v4m-4 0h8"/></svg>
    </button>
    {open && createPortal(<div className="mdx-voice-overlay" onPointerDown={e => e.stopPropagation()}>
      <section role="dialog" aria-modal="true" aria-label={c[1]}>
        <h2>{c[1]}</h2><p>{c[2]}</p>
        {voiceState.error && <p role="alert">{voiceState.error === 'full' ? c[7] : voiceState.error === 'server'
          ? ({ pt: 'O servidor de voz não respondeu.', en: 'The voice server did not respond.', es: 'El servidor de voz no respondió.' }[lang] ?? 'Voice server unavailable.') : c[6]}</p>}
        <div><button type="button" disabled={voiceState.busy} onClick={() => {
          void startVoice();
        }}>{c[3]}</button><button type="button" onClick={() => { stopVoice(); setOpen(false); }}>{c[4]}</button></div>
      </section>
    </div>, document.body)}
    {voiceState.playbackBlocked && <button type="button" className="mdx-voice-play" onClick={resumeVoiceAudio}>{c[8]}</button>}
  </span>;
});
