import { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { buildItemTooltip, itemDisplayName } from '@/controllers/interface/itemTooltip';
import type { Item } from '@/ecs/world';
import { t, type TextKey } from '@/i18n';
import { Hero } from '@/modules/hero';
import { master, showMasterPage } from '@/modules/mdx_master/master';
import { buy, buyWithMasters, byOption, changeProduct, CHOICE, coinsFor, hasOptions, inMasters, leftToday, MOST_OPTIONS, needOf, NOT_FOR_COINS, PLAIN, shop, shopItem, type ShopBuild, type ShopProduct, type ShopTag } from '@/modules/mdx_shop/shop';
import { gearOptions } from '../_shared/excellent_options';
import { Compare } from './compare';
import { Coin, MasterMark, MasterPrice, number, Picture, PriceLabel, productName } from './parts';

const MAX_AT_ONCE = 10;
const TAGS: ShopTag[] = ['', 'new', 'promo', 'limited', 'best'];

/** What the item does, in the words of its own tooltip, without the name. */
function description(item: Item | null, zen: boolean): string[] {
  if (!item) return [t(zen ? 'mdShop.delivery' : 'mdShop.vipDesc')];
  const lines = buildItemTooltip(item, Hero.heroStats())?.lines ?? [];
  // Who can wear it is the class filter's business, and what the hero lacks changes from day to day.
  const told = [t('item.canBeEquippedBy', { name: '' }), t('item.moreNeeded', { value: '' }).replace(/\s*\)$/, '')].map(text => text.trim());
  return lines.filter(line => !line.blank && line.text.trim() && !told.some(start => line.text.trim().startsWith(start))).slice(1, 14).map(line => line.text);
}

/** The owner's form: the prices in both currencies, daily limit, tag and whether it is for sale, saved for everybody at once. */
const OwnerForm = observer(({ product }: { product: ShopProduct }) => {
  const [values, setValues] = useState({ price: product.price, high: product.high, luck: product.luck, exc: product.exc, master: product.master, daily: product.daily });
  const [tag, setTag] = useState<ShopTag>(product.tag);
  const [onSale, setOnSale] = useState(product.onSale);
  const field = (name: keyof typeof values, label: string, max = 1_000_000) => (
    <label key={name}>{label}<input type="number" min={name === 'price' ? NOT_FOR_COINS : 0} max={max} value={values[name]}
      onChange={e => setValues({ ...values, [name]: Math.min(max, Math.max(name === 'price' ? NOT_FOR_COINS : 0, Math.floor(Number(e.target.value) || 0))) })} /></label>
  );
  const gear = product.choice !== CHOICE.none;
  return (
    <form className="mds-owner" onSubmit={event => { event.preventDefault(); changeProduct(product, { ...values, tag, onSale }); }}>
      <strong>{t('mdShop.owner')}</strong>
      {field('price', `${t('mdShop.ownerCoins')}${gear ? ' · +0' : ''}`)}
      {gear && field('high', t('mdShop.extra', { what: '+1' }))}
      {gear && product.hasLuck && field('luck', t('mdShop.extra', { what: t('master.luck') }))}
      {hasOptions(product) && field('exc', t('mdShop.extra', { what: t('mdShop.excellent') }))}
      {field('master', t(product.choice === CHOICE.excellent ? 'mdShop.ownerOption' : 'mdShop.ownerMaster'), 1000)}
      {field('daily', t('mdShop.daily'), 100)}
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

/** The buyer's choices: the level, luck and the options, each with what it adds to the price. */
const Build = ({ product, build, onChange }: { product: ShopProduct; build: ShopBuild; onChange: (build: ShopBuild) => void }) => {
  const plus = (value: number) => value > 0 && <small>+{number(value)}</small>;
  const wing = product.choice === CHOICE.thirdWing ? 'third' : product.choice === CHOICE.secondWing ? 'second' : null;
  const options = hasOptions(product) ? gearOptions(product, wing, build.level) : [];
  const full = build.options.length >= MOST_OPTIONS;
  const toggle = (option: number) => onChange({ ...build, options: build.options.includes(option) ? build.options.filter(o => o !== option) : [...build.options, option].sort() });
  return (
    <div className="mds-build">
      <div className="mds-levels">
        {Array.from({ length: product.top + 1 }, (_, level) => (
          <button key={level} type="button" aria-pressed={build.level === level} title={`+${number(level * product.high)} MD Coins`} onClick={() => onChange({ ...build, level })}>+{level}</button>
        ))}
        {plus(build.level * product.high)}
      </div>
      {product.hasLuck && (
        <label className="mds-luck"><input type="checkbox" checked={build.luck} onChange={e => onChange({ ...build, luck: e.target.checked })} />
          <span>{t('master.luck')}<em>{t('item.luckSoul')}<br />{t('item.luckCritical')}</em></span>{plus(product.luck)}</label>
      )}
      {options.length > 0 && (
        <fieldset>
          <legend>{t('mdShop.excellent')} · {build.options.length}/{MOST_OPTIONS}{plus(product.exc)}</legend>
          {options.map(([option, text, help]) => (
            <label key={option}><input type="checkbox" checked={build.options.includes(option)} disabled={full && !build.options.includes(option)} onChange={() => toggle(option)} /><span>{text}{help && <em>{help}</em>}</span></label>
          ))}
        </fieldset>
      )}
    </div>
  );
};

export const Detail = observer(({ product, onClose }: { product: ShopProduct; onClose: () => void }) => {
  const [count, setCount] = useState(1);
  const [build, setBuild] = useState(PLAIN);
  const [masters, setMasters] = useState(product.price === NOT_FOR_COINS);
  useEffect(() => {
    setCount(1);
    setBuild(PLAIN);
    setMasters(product.price === NOT_FOR_COINS);
  }, [product.id]);
  const left = leftToday(product);
  const most = Math.min(MAX_AT_ONCE, left ?? MAX_AT_ONCE);
  const paged = masters && byOption(product);
  const gear = product.choice !== CHOICE.none && !masters;
  const item = shopItem(product, gear ? build : PLAIN);
  const total = (masters ? product.master : coinsFor(product, build)) * count;
  const short = masters ? total > master.available : !shop.infinite && total > shop.coins;
  const over = left === 0;
  const need = masters || shop.infinite ? 0 : needOf(product, build);
  const early = need > master.done;
  const sold = masters ? product.master > 0 : product.price !== NOT_FOR_COINS;
  return (
    <aside className="mds-detail" data-no-drag>
      <button type="button" className="mds-detail-close" onClick={onClose} aria-label={t('mdShop.close')}>×</button>
      <div className="mds-stage"><Picture key={product.id} product={product} item={item} spin /></div>
      <h3>{item ? itemDisplayName(item) : productName(product)}</h3>
      {product.master > 0 && (
        <div className="mds-currency" role="group" aria-label={t('mdShop.payWith')}>
          <small>{t('mdShop.payWith')}</small>
          <button type="button" aria-pressed={!masters} disabled={product.price === NOT_FOR_COINS} title={product.price === NOT_FOR_COINS ? t('mdShop.notCoins') : undefined} onClick={() => setMasters(false)}><Coin />MD Coins</button>
          <button type="button" aria-pressed={masters} onClick={() => setMasters(true)}><MasterMark />Master Reset</button>
        </div>
      )}
      {gear && <Build product={product} build={build} onChange={setBuild} />}
      <div className="mds-about">{description(item, product.zen > 0).map((line, i) => <p key={i}>{line}</p>)}</div>
      {item && product.choice !== CHOICE.none && <Compare item={item} />}
      <ul>
        {product.width > 0 && <li>{t('mdShop.takes', { size: `${product.width}×${product.height}` })}</li>}
        {product.group >= 0 && <li>{product.days ? t('mdShop.rent', { count: product.days }) : t('mdShop.forGood')}</li>}
        {need > 0 && <li className={early ? 'is-daily' : undefined}>{t('mdShop.needs', { count: need })}</li>}
        {left !== null && <li className="is-daily">{t('mdShop.perDay', { count: product.daily, left })}</li>}
      </ul>
      <div className="mds-buy">
        {paged ? <button type="button" className="mds-gold" onClick={() => showMasterPage(`${product.group}-${product.num}`)}>{t('mdShop.toMaster')}</button> : <>
          <div className="mds-pay">
            <div className="mds-count">
              <button type="button" disabled={count <= 1} onClick={() => setCount(count - 1)} aria-label="-">−</button>
              <output>{count}</output>
              <button type="button" disabled={count >= most} onClick={() => setCount(count + 1)} aria-label="+">+</button>
            </div>
            <span className="mds-total"><small>{t('mdShop.total')}</small>{masters ? <MasterPrice value={total} /> : <><PriceLabel value={total} />{total > 0 && <small className="mds-worth">= <MasterPrice value={inMasters(total)} /></small>}</>}</span>
          </div>
          <button type="button" className="mds-gold" disabled={shop.busy || short || over || !sold || early} onClick={() => (masters ? buyWithMasters(product, count) : buy(product, count, build))}>
            {over ? t('mdShop.tomorrow') : !sold ? t('mdShop.notCoins') : early ? t('mdShop.needs', { count: need }) : short ? t(masters ? 'master.short' : 'mdShop.short') : total === 0 ? t('mdShop.take') : `${t('mdShop.buy')} · ${number(total)}`}
          </button>
        </>}
      </div>
      {shop.owner && <OwnerForm key={JSON.stringify(product)} product={product} />}
    </aside>
  );
});
