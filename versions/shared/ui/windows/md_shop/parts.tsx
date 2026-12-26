import type { ReactNode } from 'react';
import { ItemIcon } from '@/controllers/interface/components/item_icon';
import { itemDisplayName } from '@/controllers/interface/itemTooltip';
import type { Item } from '@/ecs/world';
import { t } from '@/i18n';
import { NOT_FOR_COINS, shopItem, type ShopProduct } from '@/modules/mdx_shop/shop';

export const number = (value: number): string => value.toLocaleString(document.documentElement.lang);
export const date = (ms: number): string => new Date(ms).toLocaleDateString(document.documentElement.lang);

/** The MD Coin, ours. */
export const Coin = ({ size = 16 }: { size?: number }) => (
  <svg className="mds-coin" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
    <defs>
      <linearGradient id="mds-coin-face" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffeeb0" /><stop offset=".5" stopColor="#e0a53a" /><stop offset="1" stopColor="#8d5312" />
      </linearGradient>
    </defs>
    <circle cx="16" cy="16" r="15" fill="url(#mds-coin-face)" stroke="#5b3208" />
    <circle cx="16" cy="16" r="11.5" fill="none" stroke="#fff3c4" strokeOpacity=".7" />
    <text x="16" y="20.5" textAnchor="middle" fontSize="12" fontWeight="900" fontFamily="Georgia, serif" fill="#4a2705">MD</text>
  </svg>
);

export const BrandMark = () => (
  <span className="mds-brand-mark" aria-hidden="true">
    <svg viewBox="0 0 48 56">
      <path d="M24 2 43 10v17c0 13-8 21-19 27C13 48 5 40 5 27V10z" fill="#24160f" stroke="#d6aa5d" strokeWidth="2" />
      <path d="M24 7 38 13v14c0 10-6 16-14 21-8-5-14-11-14-21V13z" fill="none" stroke="#f4d896" strokeOpacity=".48" />
      <path d="m12 17 5 4 7-9 7 9 5-4-2 9H14z" fill="#d9aa58" />
      <path d="m15 31 5-6 4 5 4-5 5 6-4 1-1 8h-8l-1-8z" fill="#f4dfb1" />
      <path d="M21 34h6v6h-6z" fill="#8f2824" />
    </svg>
  </span>
);

const ZenPile = () => (
  <svg className="mds-crown" viewBox="0 0 64 48" aria-hidden="true">
    {[[14, 38], [32, 40], [50, 38], [23, 30], [41, 30], [32, 20]].map(([x, y]) => (
      <g key={`${x}-${y}`}><ellipse cx={x} cy={y + 3} rx="11" ry="5" fill="#8d5312" /><ellipse cx={x} cy={y} rx="11" ry="5" fill="#f0c050" stroke="#fff0b4" /></g>
    ))}
  </svg>
);

const Crown = () => (
  <svg className="mds-crown" viewBox="0 0 64 48" aria-hidden="true">
    <path d="M6 40 2 12l16 12L32 4l14 20 16-12-4 28z" fill="url(#mds-coin-face)" stroke="#5b3208" strokeWidth="2" strokeLinejoin="round" />
    <path d="M8 44h48" stroke="#ffe9a6" strokeWidth="4" strokeLinecap="round" />
    <circle cx="32" cy="28" r="4" fill="#b3242b" stroke="#ffe9a6" />
  </svg>
);

/** What a product is called: the game's own name for the item, with its colour and level. */
export function productName(product: ShopProduct): string {
  const item = shopItem(product);
  if (product.zen) return `${number(product.zen * 1_000_000)} Zen`;
  return item ? itemDisplayName(item) : t('mdShop.vipName', { count: product.days });
}

export function Picture({ product, spin = false, item = shopItem(product) }: { product: ShopProduct; spin?: boolean; item?: Item | null }): ReactNode {
  return (
    <span className={`mds-picture${product.variant ? ` is-${product.variant}` : ''}`}>
      {item ? <ItemIcon item={item} spin={spin} /> : product.zen ? <ZenPile /> : <Crown />}
    </span>
  );
}

/** The Master Reset's mark, as on the shop's own tab. */
export const MasterMark = () => <svg className="mds-master-mark" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 14 5v6l-6 3.5L2 11V5zM5 10V6l3 2.5L11 6v4" /></svg>;

/** A price in Master Resets. */
export const MasterPrice = ({ value }: { value: number }): ReactNode => <b className="mds-price is-master" title={t('mdShop.masters', { count: value })}><MasterMark />{number(value)}</b>;

/** What a product costs at least: in MD Coins, in Master Resets, or either. */
export function ProductPrice({ product }: { product: ShopProduct }): ReactNode {
  return <>{product.price !== NOT_FOR_COINS && <PriceLabel value={product.price} />}{product.master > 0 && <MasterPrice value={product.master} />}</>;
}

export function PriceLabel({ value }: { value: number }): ReactNode {
  return value === 0 ? <b className="mds-free">{t('mdShop.free')}</b> : <b className="mds-price"><Coin />{number(value)}</b>;
}
