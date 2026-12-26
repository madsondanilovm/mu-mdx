import { useEffect, useMemo, useState } from 'react';
import { observer } from 'mobx-react-lite';
import qrcode from 'qrcode-generator';
import { t } from '@/i18n';
import { itemDisplayName } from '@/controllers/interface/itemTooltip';
import { loadMaster, master } from '@/modules/mdx_master/master';
import { boughtItem, changeRate, closeCharge, collect, exchange, loadPurchases, parseProduct, payPackage, sendCoins, shop, type ShopCharge } from '@/modules/mdx_shop/shop';
import { Coin, date, MasterMark, MasterPrice, number, Picture, PriceLabel, productName } from './parts';

const money = (cents: number): string => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const Charge = observer(({ charge }: { charge: ShopCharge }) => {
  const [copied, setCopied] = useState(false);
  const picture = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(charge.code);
    qr.make();
    return qr.createDataURL(5, 10);
  }, [charge.code]);
  const copy = () => {
    void navigator.clipboard?.writeText(charge.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  if (charge.paid) {
    return (
      <div className="mds-charge is-paid">
        <Coin size={72} />
        <h3>{t('mdShop.paid', { count: number(charge.coins) })}</h3>
        <button type="button" className="mds-gold" onClick={closeCharge}>{t('mdShop.back')}</button>
      </div>
    );
  }
  return (
    <div className="mds-charge">
      <img src={picture} alt="Pix" />
      <div>
        <h3>{number(charge.coins)} MD Coins · {money(charge.cents)}</h3>
        <p>{t('mdShop.scan')}</p>
        <textarea readOnly value={charge.code} onFocus={e => e.target.select()} />
        <button type="button" className="mds-gold" onClick={copy}>{copied ? t('mdShop.copied') : t('mdShop.copy')}</button>
        <p className="mds-waiting">{t('mdShop.waiting')}</p>
        <button type="button" className="mds-plain" onClick={closeCharge}>{t('mdShop.back')}</button>
      </div>
    </div>
  );
});

/** Master Resets into MD Coins: the only way to get them, besides another player. */
export const Exchange = observer(() => {
  const [count, setCount] = useState(1);
  const [sure, setSure] = useState(false);
  const [rate, setRate] = useState(shop.rate);
  const { available } = master;
  const { rate: now, coins: balance } = shop;
  useEffect(() => loadMaster(), [balance]);
  useEffect(() => setRate(now), [now]);
  const pick = (value: number) => { setSure(false); setCount(Math.max(1, Math.min(available || 1, Math.floor(value) || 1))); };
  const short = count > available;
  const coins = number(count * now);
  return (
    <div className="mds-exchange">
      <div className="mds-rate"><MasterMark /><b>1</b><i>=</i><Coin size={44} /><b>{number(now)}</b></div>
      <h3>{t('mdShop.getCoins')}</h3>
      <p>{t('mdShop.how')}</p>
      <p className="mds-saved">{t('master.saved')}: <b>{available}</b></p>
      <div className="mds-count">
        <button type="button" disabled={count <= 1} onClick={() => pick(count - 1)} aria-label="-">−</button>
        <input type="number" min={1} max={Math.max(1, available)} value={count} aria-label="Master Resets" onChange={e => pick(Number(e.target.value))} />
        <button type="button" disabled={count >= available} onClick={() => pick(count + 1)} aria-label="+">+</button>
      </div>
      <button type="button" className="mds-gold" disabled={short || shop.busy} onClick={() => {
        if (sure) exchange(count);
        setSure(!sure);
      }}>{short ? t('master.short') : sure ? t('master.sure') : `${count} Master Reset → ${coins} MD Coins`}</button>
      {shop.owner && (
        <form className="mds-owner" onSubmit={event => { event.preventDefault(); changeRate(rate); }}>
          <label>1 Master Reset = MD Coins<input type="number" min={1} max={1_000_000} value={rate} onChange={e => setRate(Math.max(1, Math.min(1_000_000, Math.floor(Number(e.target.value) || 1))))} /></label>
          <button type="submit" disabled={shop.busy}>{t('mdShop.save')}</button>
        </form>
      )}
      {shop.pix && <Packages />}
    </div>
  );
});

const Packages = observer(() => {
  if (shop.charge) return <Charge charge={shop.charge} />;
  return (
    <div className="mds-packages">
      <h3>{t('mdShop.pickPackage')}</h3>
      <p>{t('mdShop.pickPackageHint')}</p>
      <div className="mds-packs">
        {shop.packages.map(([coins, bonus, cents], index) => (
          <article key={coins} className={index === 3 ? 'is-best' : ''}>
            <span className="mds-pile">{Array.from({ length: Math.min(5, index + 1) }, (_, i) => <Coin key={i} size={40} />)}</span>
            <strong>{number(coins)}</strong>
            <small>{bonus ? t('mdShop.bonus', { count: number(bonus) }) : 'MD Coins'}</small>
            <b>{money(cents)}</b>
            <button type="button" className="mds-gold" disabled={!shop.pix || shop.busy} onClick={() => payPackage(index)}>{t('mdShop.payPix')}</button>
          </article>
        ))}
      </div>
    </div>
  );
});

export const Send = observer(() => {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [sure, setSure] = useState(false);
  const count = Math.floor(Number(amount) || 0);
  const ready = name.trim().length > 0 && count > 0;
  const short = !shop.infinite && count > shop.coins;
  const sent = shop.message?.what === 'send' && !shop.message.error;
  useEffect(() => { if (sent) setAmount(''); }, [sent]);
  return (
    <form className="mds-send" onSubmit={event => {
      event.preventDefault();
      if (!ready || short) return;
      if (sure) sendCoins(name.trim(), count);
      setSure(!sure);
    }}>
      <Coin size={56} />
      <h3>{t('mdShop.send')}</h3>
      <p>{t('mdShop.sendHint')}</p>
      <label>{t('mdShop.nick')}<input value={name} maxLength={10} autoComplete="off" spellCheck={false} onChange={e => { setName(e.target.value); setSure(false); }} /></label>
      <label>{t('mdShop.amount')}<input type="number" min={1} value={amount} onChange={e => { setAmount(e.target.value); setSure(false); }} /></label>
      {sure && <p className="mds-sure">{t('mdShop.sure', { count: number(count), name: name.trim() })}</p>}
      <button type="submit" className="mds-gold" disabled={!ready || short || shop.busy}>
        {!ready ? t('mdShop.sendEmpty') : short ? t('mdShop.short') : t('mdShop.sendButton', { count: number(count), name: name.trim() })}
      </button>
    </form>
  );
});

export const Purchases = observer(() => {
  useEffect(() => loadPurchases(), []);
  if (!shop.purchases.length) return <p className="mds-empty">{t('mdShop.noPurchases')}</p>;
  return (
    <ul className="mds-purchases">
      {shop.purchases.map(purchase => {
        const product = shop.products.find(p => p.id === purchase.product) ?? parseProduct([purchase.product, '', 0, 0, 0, '', 0, 0, 0, 0]);
        if (!product) return null;
        const item = boughtItem(product, purchase.build);
        return (
          <li key={purchase.id}>
            <Picture product={product} item={item} />
            <span><strong>{item ? itemDisplayName(item) : productName(product)}</strong>
              <small>{date(purchase.at)}{purchase.until ? ` · ${t('mdShop.until', { date: date(purchase.until) })}` : ''}</small></span>
            {purchase.masters ? <MasterPrice value={purchase.price} /> : <PriceLabel value={purchase.price} />}
            {purchase.delivered ? <em>{t('mdShop.delivered')}</em>
              : <button type="button" className="mds-gold" disabled={shop.busy} onClick={() => collect(purchase.id)}>{t('mdShop.collect')}</button>}
          </li>
        );
      })}
    </ul>
  );
});
