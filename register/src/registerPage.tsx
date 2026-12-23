import { AccountForms } from '../../src/modules/servers/AccountForms';

export const RegisterPage = () => <main className="register-page mdx-register-page">
  <AccountForms api={import.meta.env.VITE_REGISTER_API || '/api/register'} lang="pt" />
</main>;
