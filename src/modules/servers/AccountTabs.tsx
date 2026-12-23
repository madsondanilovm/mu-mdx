import './accountForms.css';

/** "Sign in | Create account" at the top of both cards, so a new player sees where to start. */
export const AccountTabs = ({ current, enter, create, onEnter, onCreate }: {
  current: 'enter' | 'create'; enter: string; create: string; onEnter?: () => void; onCreate?: () => void;
}) => <div className="mdx-account-tabs">
  <button type="button" aria-pressed={current === 'enter'} onClick={onEnter}>{enter}</button>
  <button type="button" aria-pressed={current === 'create'} onClick={onCreate}>{create}</button>
</div>;
