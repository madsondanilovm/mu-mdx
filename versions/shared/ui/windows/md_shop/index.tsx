import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { observer } from 'mobx-react-lite';
import { runInAction } from 'mobx';
import { MuWindows } from '@/controllers/interface/windowManager';
import { isKey } from '@/controllers/interface/keyBindings';
import { useEventBus } from '@/controllers/interface/hooks';
import { Ecs } from '@/ecs/current';
import { useWindowChrome } from '@/controllers/interface/components/mu_window';
import { useIsMobile } from '@/controllers/interface/mobile';
import { t, type TextKey } from '@/i18n';
import { Hero } from '@/modules/hero';
import { inClass, leftToday, openShop, shop, type ShopProduct } from '@/modules/mdx_shop/shop';
import { loadMaster, master } from '@/modules/mdx_master/master';
import { Detail } from './detail';
import { MasterPage } from './master';
import { Exchange, Purchases, Send } from './pages';
import { BrandMark, Coin, date, MasterMark, number, Picture, ProductPrice, productName } from './parts';
import './style.less';

const ID = 'md_shop';
const WIDTH = 1180;
const HEIGHT = 700;
/** Cards drawn at first and added per scroll: the whole catalogue is several hundred. */
const PAGE = 48;

/** Over the touch controls (400, 1000 in `hud/mobile_controls`): on a phone the shop is the whole screen. */
const MOBILE_LAYER = 1200;

type Page = 'coins' | 'send' | 'purchases' | 'master';

/** Sidebar icons, 16x16 strokes. */
const CATEGORIES: { id: string; icon: string }[] = [
  { id: 'featured', icon: 'm8 2 1.8 3.9 4.2.5-3.1 2.9.8 4.2L8 11.4l-3.7 2.1.8-4.2L2 6.4l4.2-.5z' },
  { id: 'all', icon: 'M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z' },
  { id: 'spells', icon: 'M3 2h8l2 2v10H5l-2-2zM6 5h4M6 8h4M6 11h2' },
  { id: 'quest', icon: 'M8 2v7M8 12v2M5 2h6M4 14h8' },
  { id: 'upgrade', icon: 'm8 2 5 5-5 7-5-7zM3 7h10' },
  { id: 'pets', icon: 'M4 7a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M8 5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M12 7a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M4.5 13c0-3 2-4.5 3.5-4.5s3.5 1.5 3.5 4.5c-1 1.300-6 1.300-7 0' },
  { id: 'wings', icon: 'M8 4v9M8 6C6 2 3 2 1.500 3c0 5 3 7 6.500 7M8 6c2-4 5-4 6.500-3 0 5-3 7-6.500 7' },
  { id: 'armors', icon: 'M5 2 2 4v4h2v6h8V8h2V4l-3-2c-1 2-5 2-6 0' },
  { id: 'weapons', icon: 'M13 2 5.500 9.500M13 2v3L7 11M4 8l4 4M5 11l-3 3' },
  { id: 'jewelry', icon: 'M8 14a4 4 0 1 0 0-8 4 4 0 0 0 0 8M6 2h4l1 2-3 2-3-2z' },
  { id: 'others', icon: 'M3 6h10v8H3zM2 4h12v2H2zM8 4v10M5 4c0-3 3-2 3 0 0-2 3-3 3 0' },
  { id: 'zen', icon: 'M8 7c3.500 0 5.500-1 5.500-2.500S11.500 2 8 2 2.500 3 2.500 4.500 4.500 7 8 7M2.500 4.500v7C2.500 13 4.500 14 8 14s5.500-1 5.500-2.500v-7M2.500 8c0 1.500 2 2.500 5.500 2.500s5.500-1 5.500-2.500' },
  { id: 'vip', icon: 'M2 12 1.500 5 5 8l3-5 3 5 3.500-3-.500 7zM2 14h12' },
];
const CLASSES = ['DW', 'DK', 'ELF', 'MG', 'DL', 'SUM', 'RF'];

const Icon = ({ path }: { path: string }) => <svg viewBox="0 0 16 16" aria-hidden="true"><path d={path} /></svg>;

const isIn = (product: ShopProduct, category: string) =>
  category === 'all' || (category === 'featured' ? product.featured || product.tag === 'promo' : product.category === category);

const Card = observer(({ product, picked, onPick }: { product: ShopProduct; picked: boolean; onPick: () => void }) => {
  const left = leftToday(product);
  return (
    <button type="button" aria-pressed={picked} className={`mds-card${picked ? ' is-picked' : ''}${product.onSale ? '' : ' is-off'}`} onClick={onPick}>
      {product.tag && <i className={`mds-tag is-${product.tag}`}>{t(`mdShop.tag.${product.tag}` as TextKey)}</i>}
      {left !== null && <i className="mds-left">{left}/{product.daily}</i>}
      {!product.onSale && <i className="mds-tag is-hidden">{t('mdShop.offSale')}</i>}
      <Picture product={product} />
      {product.level > 0 && product.group < 12 && <small className="mds-card-level">+{product.level}</small>}
      <strong>{productName(product)}</strong>
      <span className="mds-card-foot"><ProductPrice product={product} />{product.days > 0 && <small>{t('mdShop.days', { count: product.days })}</small>}</span>
    </button>
  );
});

const Notice = observer(() => {
  if (!shop.message) return null;
  const { what, error } = shop.message;
  // Bought but kept is good news too.
  const good = !error || error === 'kept';
  const known = ['kept', 'bag', 'coins', 'masters', 'need', 'daily', 'price', 'nobody', 'self', 'amount', 'slow', 'pixfailed'];
  if (!error && !['buy', 'send', 'price', 'collect', 'exchange', 'rate'].includes(what)) return null;
  const key = error ? `mdShop.err.${error === 'nopix' ? 'pixfailed' : known.includes(error) ? error : 'failed'}` : `mdShop.ok.${what === 'rate' ? 'price' : what}`;
  return <p className={`mds-notice${good ? ' is-good' : ''}`} role="status">{t(key as TextKey)}</p>;
});

export const MdShopWindow = observer(() => {
  const open = MuWindows.isOpen(ID);
  const mobile = useIsMobile();
  const [category, setCategory] = useState('featured');
  const [page, setPage] = useState<Page | null>(null);
  const [family, setFamily] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [drawn, setDrawn] = useState(PAGE);
  const close = () => MuWindows.setOpen(ID, false);
  const chrome = useWindowChrome(ID, { width: WIDTH, height: HEIGHT, onClose: close });

  useEventBus('keyPressed', key => {
    if (isKey('mdShop', key) && Ecs.world?.playerEntity) MuWindows.setOpen(ID, !MuWindows.isOpen(ID));
  });

  const { wanted } = master;
  useEffect(() => {
    if (!open) return;
    openShop();
    loadMaster();
  }, [open]);
  useEffect(() => {
    if (!open || !wanted) return;
    setPage('master');
    runInAction(() => { master.wanted = false; });
  }, [open, wanted]);
  useEffect(() => setDrawn(PAGE), [category, family, query]);

  const products = shop.products;
  const counts = useMemo(() => new Map(CATEGORIES.map(c => [c.id, products.filter(p => isIn(p, c.id)).length])), [products]);
  const listed = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter(p => (needle ? true : isIn(p, category)) && (family === null || inClass(p, family))
      && (!needle || productName(p).toLowerCase().includes(needle)));
  }, [products, category, family, query]);

  // Bought with Master Resets: what is left of them.
  const bought = shop.message?.what === 'buy';
  useEffect(() => { if (open && bought) loadMaster(); }, [open, bought]);

  if (!open) return null;
  const product = products.find(p => p.id === picked) ?? null;
  const spotlight = !page && !query && category === 'featured' && !product
    ? listed.find(p => p.featured && p.onSale) ?? listed[0]
    : null;
  const mine = Hero.charClass >> 2;
  const go = (id: string) => { setCategory(id); setPage(null); setQuery(''); setPicked(null); };

  let body: ReactNode;
  if (page === 'coins') body = <Exchange />;
  else if (page === 'send') body = <Send />;
  else if (page === 'purchases') body = <Purchases />;
  else if (page === 'master') body = <MasterPage />;
  else if (!shop.ready) body = <p className="mds-empty">{t('mdShop.loading')}</p>;
  else {
    body = (
      <>
        <div className="mds-viewhead">
          <div><small>{t('mdShop.collection')}</small><h3>{t(`mdShop.cat.${category}` as TextKey)}</h3></div>
          <span>{t('mdShop.results', { count: listed.length })}</span>
        </div>
        <div className="mds-filters">
          {CLASSES.map((name, index) => (
            <button key={name} type="button" aria-pressed={family === index} onClick={() => setFamily(family === index ? null : index)}>{name}</button>
          ))}
          <button type="button" aria-pressed={family === mine} onClick={() => setFamily(mine)}>{t('mdShop.myClass')}</button>
          <button type="button" aria-pressed={family === null} onClick={() => setFamily(null)}>{t('mdShop.allClasses')}</button>
          <input type="search" value={query} placeholder={t('mdShop.search')} onChange={e => setQuery(e.target.value)} />
        </div>
        {spotlight && <section className="mds-spotlight" aria-label={t('mdShop.spotlight')}>
          <div className="mds-spotlight-art"><Picture product={spotlight} spin /></div>
          <div className="mds-spotlight-copy">
            <small>{t('mdShop.spotlight')}</small>
            <strong>{productName(spotlight)}</strong>
            <p>{t('mdShop.spotlightHint')}</p>
          </div>
          <span className="mds-spotlight-price"><ProductPrice product={spotlight} />{spotlight.days > 0 && <small>{t('mdShop.days', { count: spotlight.days })}</small>}</span>
          <button type="button" className="mds-gold" onClick={() => setPicked(spotlight.id)}>{t('mdShop.viewDetails')}</button>
        </section>}
        <div className="mds-grid" onScroll={e => {
          const el = e.currentTarget;
          if (drawn < listed.length && el.scrollTop + el.clientHeight > el.scrollHeight - 300) setDrawn(drawn + PAGE);
        }}>
          {listed.slice(0, drawn).map(p => <Card key={p.id} product={p} picked={p.id === picked} onPick={() => setPicked(p.id)} />)}
          {!listed.length && <p className="mds-empty">{t('mdShop.none')}</p>}
        </div>
      </>
    );
  }

  return (
    <section ref={chrome.ref as React.Ref<HTMLElement>} role="dialog" aria-label={t('mdShop.title')}
      className={`md-shop${mobile ? ' is-mobile' : ''}`} onPointerDown={mobile ? undefined : chrome.onPointerDown}
      style={mobile ? { zIndex: MOBILE_LAYER } : {
        ...chrome.style,
        ...(chrome.anchored ? { left: '50%', top: '50%', transform: `translate(-50%, -50%) scale(${chrome.scale})`, transformOrigin: 'center' } : {}),
      }}>
      <i className="mds-corner is-tl" /><i className="mds-corner is-tr" /><i className="mds-corner is-bl" /><i className="mds-corner is-br" />
      <header>
        <BrandMark />
        <div className="mds-title"><small className="mds-kicker">{t('mdShop.exclusive', { brand: 'MU MDx' })}</small><h2>{t('mdShop.title')}</h2><small>{t('mdShop.subtitle')}</small></div>
        <p className="mds-exclusive"><span>{t('mdShop.headerLine')}</span>{shop.vip > 0 && <em>{t('mdShop.vipUntil', { date: date(shop.vip) })}</em>}</p>
        <div className="mds-balance" data-no-drag>
          <Coin size={20} /><b>{shop.infinite ? '∞' : number(shop.coins)}</b>
          <button type="button" className="mds-gold" onClick={() => setPage(shop.gives ? 'send' : 'coins')}>{t(shop.gives ? 'mdShop.send' : 'mdShop.getCoins')}</button>
        </div>
        <button type="button" data-no-drag className="mds-close" onClick={close} aria-label={t('mdShop.close')}>×</button>
      </header>
      <div className="mds-divider"><i /></div>
      <div className={`mds-body${product && !page ? ' has-detail' : ''}`} data-no-drag>
        <nav>
          {CATEGORIES.map(c => (
            <button key={c.id} type="button" aria-pressed={!page && !query && category === c.id} onClick={() => go(c.id)}>
              <Icon path={c.icon} /><span>{t(`mdShop.cat.${c.id}` as TextKey)}</span><small>{counts.get(c.id) || ''}</small>
            </button>
          ))}
          <hr />
          <button type="button" aria-pressed={page === 'master'} onClick={() => setPage('master')}><Icon path="M8 1.5 14 5v6l-6 3.5L2 11V5zM5 10V6l3 2.5L11 6v4" /><span>Master Reset</span></button>
          <button type="button" aria-pressed={page === 'send'} onClick={() => setPage('send')}><Icon path="M2 8 14 2l-4 12-3-5zM7 9l7-7" /><span>{t('mdShop.send')}</span></button>
          <button type="button" aria-pressed={page === 'purchases'} onClick={() => setPage('purchases')}><Icon path="M3 5h10l1 9H2zM5.500 7V4a2.500 2.500 0 0 1 5 0v3" /><span>{t('mdShop.purchases')}</span></button>
        </nav>
        <main>
          {page !== 'coins' && (
            <p className="mds-rule"><MasterMark /><span>{t('mdShop.noMoney', { coins: number(shop.rate) })}</span>
              <button type="button" onClick={() => setPage('coins')}>{t('mdShop.getCoins')}</button></p>
          )}
          {body}<Notice />
        </main>
        {product && !page && <Detail product={product} onClose={() => setPicked(null)} />}
      </div>
      <footer>{t('mdShop.delivery')}</footer>
    </section>
  );
});
