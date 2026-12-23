import { AccountForms } from '../../src/modules/servers/AccountForms';

const asked = new URLSearchParams(location.search).get('lang')?.slice(0, 2);
const lang = asked === 'en' || asked === 'es' ? asked : 'pt';
/** The game beside this page: play.<domain>, or port 80 when the server runs on a bare IP. */
const play = () => {
  location.href = `${location.protocol}//${location.hostname.replace(/^register\./, 'play.')}/?lang=${lang}`;
};

export const RegisterPage = () => <main className="register-page mdx-register-page">
  <AccountForms api={import.meta.env.VITE_REGISTER_API || '/api/register'} lang={lang} onCreated={play} onCancel={play} />
</main>;
