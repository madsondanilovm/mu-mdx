import './style.less';
import { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { t, type TextKey } from '@/i18n';
import { MuWindows } from '@/controllers/interface/windowManager';
import { useWindowChrome } from '@/controllers/interface/components/mu_window';

type Category = 'buffs' | 'vip';
type Product = { category: Category; name: TextKey; description: TextKey; coins: number };

// Suggested catalogue prices. Checkout and entitlement delivery are intentionally disabled.
const PRODUCTS: readonly Product[] = [
  { category: 'buffs', name: 'mdShop.strength', description: 'mdShop.strengthDesc', coins: 100 },
  { category: 'buffs', name: 'mdShop.defense', description: 'mdShop.defenseDesc', coins: 100 },
  { category: 'vip', name: 'mdShop.vip7', description: 'mdShop.vipDesc', coins: 700 },
  { category: 'vip', name: 'mdShop.vip30', description: 'mdShop.vipDesc', coins: 2500 },
];

export const MdShopWindow = observer(() => {
  const [category, setCategory] = useState<Category | 'all'>('all');
  const close = () => MuWindows.setOpen('md_shop', false);
  const chrome = useWindowChrome('md_shop', { width: 500, height: 340, onClose: close });
  if (!MuWindows.isOpen('md_shop')) return null;
  return (
    <section ref={chrome.ref as React.Ref<HTMLElement>} role="dialog" aria-label={t('mdShop.title')}
      className="md-shop" onPointerDown={chrome.onPointerDown}
      style={{ ...chrome.style, ...(chrome.anchored ? {
        left: '50%', top: '50%', transform: `translate(-50%, -50%) scale(${chrome.scale})`, transformOrigin: 'center',
      } : {}) }}>
      <header>
        <div><small>{t('mdShop.subtitle')}</small><h2>{t('mdShop.title')}</h2></div>
        <button data-no-drag type="button" onClick={close}>{t('mdShop.close')}</button>
      </header>
      <nav data-no-drag>
        {(['all', 'buffs', 'vip'] as const).map(c => (
          <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)}>
            {t(c === 'all' ? 'mdShop.all' : c === 'buffs' ? 'mdShop.buffs' : 'mdShop.vip')}
          </button>
        ))}
      </nav>
      <div className="md-shop-products">
        {PRODUCTS.filter(p => category === 'all' || p.category === category).map(p => (
          <article key={p.name}>
            <span className="md-shop-symbol" aria-hidden="true">{p.category === 'vip' ? '♛' : '✦'}</span>
            <div><strong>{t(p.name)}</strong><p>{t(p.description)}</p><b>{p.coins} MD Coins</b></div>
          </article>
        ))}
      </div>
      <footer>{t('mdShop.preview')}</footer>
    </section>
  );
});
