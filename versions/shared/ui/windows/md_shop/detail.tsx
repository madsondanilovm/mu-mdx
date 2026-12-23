import { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { buildItemTooltip } from '@/controllers/interface/itemTooltip';
import { t, type TextKey } from '@/i18n';
import { Hero } from '@/modules/hero';
import { buy, changeProduct, leftToday, shop, shopItem, type ShopProduct, type ShopTag } from '@/modules/mdx_shop/shop';
import { number, Picture, PriceLabel, productName } from './parts';

const MAX_AT_ONCE = 10;
const TAGS: ShopTag[] = ['', 'new', 'promo', 'limited', 'best'];

/** What the item does, in the words of its own tooltip, without the name. */
function description(product: ShopProduct): string[] {
  const item = shopItem(product);
  if (!item) return [t('mdShop.vipDesc')];
  const lines = buildItemTooltip(item, Hero.heroStats())?.lines ?? [];
  // Who can wear it is the class filter's business, and what the hero lacks changes from day to day.
  const told = [t('item.canBeEquippedBy', { name: '' }), t('item.moreNeeded', { value: '' }).replace(/\s*\)$/, '')].map(text => text.trim());
  return lines.filter(line => !line.blank && line.text.trim() && !told.some(start => line.text.trim().startsWith(start))).slice(1, 9).map(line => line.text);
}

/** The owner's form: price, daily limit, tag and whether it is for sale, saved for everybody at once. */
const OwnerForm = observer(({ product }: { product: ShopProduct }) => {
  const [price, setPrice] = useState(product.price);
  const [daily, setDaily] = useState(product.daily);
  const [tag, setTag] = useState<ShopTag>(product.tag);
  const [onSale, setOnSale] = useState(product.onSale);
  const value = (text: string) => Math.max(0, Math.floor(Number(text) || 0));
  return (
    <form className="mds-owner" onSubmit={event => { event.preventDefault(); changeProduct(product, { price, daily, tag, onSale }); }}>
      <strong>{t('mdShop.owner')}</strong>
      <label>{t('mdShop.price')}<input type="number" min={0} max={1_000_000} value={price} onChange={e => setPrice(value(e.target.value))} /></label>
      <label>{t('mdShop.daily')}<input type="number" min={0} max={100} value={daily} onChange={e => setDaily(value(e.target.value))} /></label>
      <label>{t('mdShop.tag')}
        <select value={tag} onChange={e => setTag(e.target.value as ShopTag)}>
          {TAGS.map(id => <option key={id} value={id}>{t(`mdShop.tag.${id || 'none'}` as TextKey)}</option>)}
        </select>
      </label>
      <label className="mds-check"><input type="checkbox" checked={onSale} onChange={e => setOnSale(e.target.checked)} />{t('mdShop.onSale')}</label>
      <button type="submit" disabled={shop.busy}>{t('mdShop.save')}</button>
    </form>
  );
});

export const Detail = observer(({ product, onClose }: { product: ShopProduct; onClose: () => void }) => {
  const [count, setCount] = useState(1);
  useEffect(() => setCount(1), [product.id]);
  const left = leftToday(product);
  const most = Math.min(MAX_AT_ONCE, left ?? MAX_AT_ONCE);
  const total = product.price * count;
  const short = !shop.infinite && total > shop.coins;
  const over = left === 0;
  return (
    <aside className="mds-detail" data-no-drag>
      <button type="button" className="mds-detail-close" onClick={onClose} aria-label={t('mdShop.close')}>×</button>
      <div className="mds-stage"><Picture key={product.id} product={product} spin /></div>
      <h3>{productName(product)}</h3>
      <div className="mds-about">{description(product).map((line, i) => <p key={i}>{line}</p>)}</div>
      <ul>
        {product.width > 0 && <li>{t('mdShop.takes', { size: `${product.width}×${product.height}` })}</li>}
        {product.level > 0 && product.group < 12 && <li>{t('mdShop.gear', { level: product.level })}</li>}
        {product.group >= 0 && <li>{product.days ? t('mdShop.rent', { count: product.days }) : t('mdShop.forGood')}</li>}
        {left !== null && <li className="is-daily">{t('mdShop.perDay', { count: product.daily, left })}</li>}
      </ul>
      <div className="mds-pay">
        <div className="mds-count">
          <button type="button" disabled={count <= 1} onClick={() => setCount(count - 1)} aria-label="-">−</button>
          <output>{count}</output>
          <button type="button" disabled={count >= most} onClick={() => setCount(count + 1)} aria-label="+">+</button>
        </div>
        <span className="mds-total"><small>{t('mdShop.total')}</small><PriceLabel value={total} /></span>
      </div>
      <button type="button" className="mds-gold" disabled={shop.busy || short || over} onClick={() => buy(product, count)}>
        {over ? t('mdShop.tomorrow') : short ? t('mdShop.short') : total === 0 ? t('mdShop.take') : `${t('mdShop.buy')} · ${number(total)}`}
      </button>
      {shop.owner && <OwnerForm key={`${product.id}:${product.price}:${product.daily}:${product.tag}:${product.onSale}`} product={product} />}
    </aside>
  );
});
