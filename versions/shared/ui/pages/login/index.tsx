import { useEffect, useRef, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { i18n, t } from '@/i18n';
import { Servers } from '@/modules/servers';
import { Session } from '@/modules/session';
import { MsgBox } from '@/controllers/interface';
import { MuWindows } from '@/controllers/interface/windowManager';
import { MAX_PASSWORD_LENGTH, MAX_USERNAME_LENGTH } from '@/modules/servers/serverAccounts';
import { registerApiUrl, registerUrl } from '@/modules/servers/serverServices';
import { MuLogo } from '@/controllers/interface/components/mu_logo';
import { playUiSound } from '@/controllers/sound/sfx';
import { AccountTabs } from '@/modules/servers/AccountTabs';
import { RegisterWindow } from './registerWindow';
import './style.less';

export const LoginPage = observer(() => {
  const [registering, setRegistering] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const [notice, setNotice] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const signupApi = registerApiUrl();
  const signupPage = signupApi ? '' : registerUrl();

  const submit = () => {
    if (Session.loginProcessing) return;
    setNotice('');
    if (!Session.canSubmitLogin) {
      Session.loginError = t('login.enterCredentials');
      return;
    }
    Session.loginError = undefined;
    Session.loginProcessing = true;
    Session.submitLogin();
  };

  const register = () => {
    setNotice('');
    Session.loginError = undefined;
    setRegistering(true);
  };

  useEffect(() => {
    if (registering || recovering) return;
    const onKey = (e: KeyboardEvent) => {
      if (Session.loginConflict) return;
      if ((e.key !== 'Enter' && e.key !== 'Escape') || e.isComposing ||
          MsgBox.msgWin || MuWindows.isOpen('options') || e.target instanceof HTMLAnchorElement) return;
      e.preventDefault();
      if (e.repeat) return;
      playUiSound('click');
      if (e.key === 'Escape') Session.cancelLogin();
      else form.current?.requestSubmit();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [registering, recovering]);

  if (registering || recovering) return (
    <div className="login-page mdx-register-back">
      <MuLogo />
      <RegisterWindow recovery={recovering} onCreated={username => {
        Session.username = username;
        Session.password = '';
        Session.loginError = undefined;
        setNotice(t('register.created'));
        setRegistering(false); setRecovering(false);
      }} onCancel={() => { setRegistering(false); setRecovering(false); }} />
    </div>
  );

  return (
    <div className="login-page mdx-login-page">
      <section className="mdx-login-card" aria-label="MU MDx">
        <div className="mdx-login-brand">MU <strong>MDx</strong><small>ONLINE</small></div>
        <p className="mdx-login-server">{Servers.selectedServer
          ? `${Servers.selectedServer.name} · ${Servers.selectedServer.channelName || `Ch. ${Servers.selectedServer.channel}`}`
          : 'MU MDx Online'}</p>
        {signupApi && <AccountTabs current="enter" enter={t('login.enter')} create={t('login.createAccount')} onCreate={register} />}
        <form ref={form} onSubmit={e => { e.preventDefault(); submit(); }}>
          <label>{t('login.id')}
            <input autoFocus={!Session.username} autoComplete="username" value={Session.username}
              maxLength={MAX_USERNAME_LENGTH} onChange={e => { Session.username = e.target.value; }} />
          </label>
          <label>{t('login.password')}
            <input autoFocus={!!Session.username} type="password" autoComplete="current-password"
              placeholder={Session.savedToken ? t('login.savedLogin') : undefined} value={Session.password}
              maxLength={MAX_PASSWORD_LENGTH} onChange={e => { Session.password = e.target.value; }} />
          </label>
          <label className="mdx-login-remember">
            <input type="checkbox" checked={Session.rememberLogin}
              onChange={e => { Session.rememberLogin = e.target.checked; }} />{t('login.rememberMe')}
          </label>
          {Session.loginConflict ? (
            <div className="mdx-login-conflict" role="alertdialog" aria-label={t('login.alreadyConnected')}>
              <p>{t('login.alreadyConnected')}</p>
              <button type="button" onClick={() => Session.confirmTakeover()}>{t('login.disconnectPrevious')}</button>
              <button type="button" onClick={() => { Session.loginConflict = false; Session.loginError = undefined; }}>{t('common.off')}</button>
            </div>
          ) : !!Session.loginError && <p role="alert">{Session.loginError}</p>}
          {!Session.loginError && notice && <p role="status">{notice}</p>}
          <button className="mdx-login-submit" type="submit" disabled={Session.loginProcessing || Session.loginConflict}>{t('login.enter')}</button>
          {signupApi && <button className="mdx-login-register" type="button" onClick={register}>{t('login.createFree')}</button>}
          {signupPage && <a className="mdx-login-register" href={signupPage} target="_blank" rel="noopener noreferrer">{t('login.createFree')}</a>}
          <div className="mdx-login-more">
            {signupApi && <button type="button" onClick={() => setRecovering(true)}>
              {i18n.current.code.startsWith('pt') ? 'Recuperar senha' : i18n.current.code.startsWith('es') ? 'Recuperar contraseña' : 'Recover password'}
            </button>}
            <button type="button" onClick={() => Session.cancelLogin()}>{t('login.back')}</button>
          </div>
        </form>
      </section>
    </div>
  );
});
