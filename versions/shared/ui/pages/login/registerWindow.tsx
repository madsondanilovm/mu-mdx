import { observer } from 'mobx-react-lite';
import { i18n } from '@/i18n';
import { registerApiUrl } from '@/modules/servers/serverServices';
import { AccountForms } from '@/modules/servers/AccountForms';

export const RegisterWindow = observer(({ onCreated, onCancel, recovery }: {
  onCreated: (username: string) => void; onCancel: () => void; recovery?: boolean;
}) => {
  const lang = i18n.current.code.split('-')[0];
  return <div className="mdx-account-position"><AccountForms api={registerApiUrl()}
    lang={lang === 'pt' || lang === 'es' ? lang : 'en'} onCreated={onCreated} onCancel={onCancel}
    initialMode={recovery ? 'recover' : 'register'} /></div>;
});
