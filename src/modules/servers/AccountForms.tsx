import { useState } from 'react';
import { validateSignup } from './registerRules';
import { SecurityFields } from './SecurityFields';
import { validSecurityAnswer } from './securityQuestions';
import { AccountTabs } from './AccountTabs';
import './accountForms.css';

export function AccountForms({ api, lang = 'pt', onCancel, onCreated, initialMode = 'register' }: {
  api: string; lang?: 'pt' | 'en' | 'es'; onCancel?: () => void; onCreated?: (name: string) => void; initialMode?: 'register' | 'recover';
}) {
  const labels = {
    pt: ['Criar conta', 'Recuperar senha', 'Conta', 'Senha', 'Confirmar senha', 'Código de recuperação', 'Salvar', 'Continuar', 'Cancelar', 'Guarde este código em local seguro. Ele será necessário para recuperar a conta.', 'Fale com o suporte no Discord se perder os dados.', 'Entrar', 'Criar minha conta', '4 a 10 letras ou números, sem espaço', '4 a 10 caracteres, sem acento'],
    en: ['Create account', 'Recover password', 'Account', 'Password', 'Confirm password', 'Recovery code', 'Save', 'Continue', 'Cancel', 'Keep this code safe. You will need it to recover your account.', 'Contact Discord support if you lose your details.', 'Sign in', 'Create my account', '4 to 10 letters or numbers, no spaces', '4 to 10 characters, no accents'],
    es: ['Crear cuenta', 'Recuperar contraseña', 'Cuenta', 'Contraseña', 'Confirmar contraseña', 'Código de recuperación', 'Guardar', 'Continuar', 'Cancelar', 'Guarda este código en un lugar seguro para recuperar tu cuenta.', 'Contacta con soporte en Discord si pierdes tus datos.', 'Entrar', 'Crear mi cuenta', '4 a 10 letras o números, sin espacios', '4 a 10 caracteres, sin acentos'],
  }[lang];
  const [mode, setMode] = useState<'register' | 'recover'>(initialMode);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [code, setCode] = useState('');
  const [issued, setIssued] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(false);

  const submit = async () => {
    if (busy) return;
    if (validateSignup({ username, password, confirm }) || !validSecurityAnswer(question, answer)
      || (mode === 'recover' && !/^[a-f0-9]{32}$/i.test(code.trim()))) {
      setError(lang === 'pt' ? 'Confira os campos, a pergunta e os dados de recuperação.' : lang === 'es' ? 'Revisa los campos y los datos de recuperación.' : 'Check the fields and recovery details.');
      return;
    }
    setBusy(true); setError('');
    try {
      const res = await fetch(mode === 'register' ? api : api + '/recover', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, question, answer, code: code.trim() }),
      });
      const body = await res.json();
      if (!res.ok || !body.recoveryCode && !body.code) {
        setError(body.error || 'Não foi possível concluir. Procure o suporte no Discord.');
        return;
      }
      setIssued(body.recoveryCode || body.code);
      setCreated(mode === 'register');
      setPassword(''); setConfirm(''); setAnswer(''); setCode('');
    } catch { setError(lang === 'pt' ? 'Não foi possível conectar ao servidor.' : 'Could not connect to the server.'); }
    finally { setBusy(false); }
  };
  const changeMode = () => {
    setMode(mode === 'register' ? 'recover' : 'register');
    setError(''); setPassword(''); setConfirm(''); setAnswer(''); setCode(''); setQuestion('');
  };
  return <section className="mdx-account-card" onKeyDown={e => e.stopPropagation()}>
    <header><strong>MU MDx</strong><small> ONLINE</small></header>
    {issued ? <>
      <p>{labels[9]}</p><output className="mdx-recovery-code">{issued}</output>
      <button type="button" onClick={() => {
        if (created && onCreated) { onCreated(username); return; }
        setIssued(''); setCreated(false); setMode('register'); onCancel?.();
      }}>{labels[7]}</button>
    </> : <form onSubmit={e => { e.preventDefault(); void submit(); }}>
      {mode === 'register' && onCancel ? <AccountTabs current="create" enter={labels[11]} create={labels[0]} onEnter={onCancel} />
        : <h2>{labels[mode === 'register' ? 0 : 1]}</h2>}
      <label>{labels[2]}<input required autoComplete="username" minLength={4} maxLength={10} placeholder={mode === 'register' ? labels[13] : undefined} value={username} onChange={e => setUsername(e.target.value)} /></label>
      {mode === 'recover' && <label>{labels[5]}<input required autoComplete="off" maxLength={32} value={code} onChange={e => setCode(e.target.value)} /></label>}
      <label>{labels[3]}<input required type="password" autoComplete="new-password" minLength={4} maxLength={10} placeholder={labels[14]} value={password} onChange={e => setPassword(e.target.value)} /></label>
      <label>{labels[4]}<input required type="password" autoComplete="new-password" maxLength={10} value={confirm} onChange={e => setConfirm(e.target.value)} /></label>
      <SecurityFields question={question} answer={answer} onQuestion={setQuestion} onAnswer={setAnswer} lang={lang} />
      {error && <p role="alert">{error}</p>}
      <button className="mdx-account-submit" type="submit" disabled={busy}>{labels[mode === 'register' ? 12 : 6]}</button>
      <button type="button" onClick={changeMode}>{labels[mode === 'register' ? 1 : 0]}</button>
      {onCancel && <button type="button" onClick={onCancel}>{labels[8]}</button>}
      {mode === 'recover' && <small>{labels[10]}</small>}
    </form>}
  </section>;
}
