import './style.less';
import { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { MuWindows } from '@/controllers/interface/windowManager';
import { useWindowChrome } from '@/controllers/interface/components/mu_window';
import { ItemIcon } from '@/controllers/interface/components/item_icon';
import { itemDisplayName } from '@/controllers/interface/itemTooltip';
import { useIsMobile } from '@/controllers/interface/mobile';
import { uiClick } from '@/controllers/sound/sfx';
import { t } from '@/i18n';
import { claimKit, kitParts, KITS, starter, STARTER_WINDOW, type KitPart, type KitPicks } from '@/modules/mdx_starter/starter';

const WIDTH = 640;
const HEIGHT = 520;
/** Over the touch controls (400, 1000 in `hud/mobile_controls`), as the MD Shop. */
const MOBILE_LAYER = 1200;
/** The wizardry families: DW and Summoner. */
const WIZARDS = [0, 5];

/** The option a part starts on: damage on what hits, life on what protects. OpenMU's numbers, 1-6. */
const FIRST: Record<KitPart, number> = { weapon: 6, pendant: 6, armor: 6, shield: 4, ring: 6 };
const ATTACK: readonly KitPart[] = ['weapon', 'pendant'];

/** The six options in OpenMU's order (option n is excellent bit n - 1), best known first. */
function options(part: KitPart, wizard: boolean): [number, string][] {
  if (!ATTACK.includes(part)) {
    return [[6, t('item.exc.maxLife')], [5, t('item.exc.maxMana')], [4, t('item.exc.damageDecrease')], [3, t('item.exc.reflect')], [2, t('item.exc.defenseRate')], [1, t('item.exc.zen')]];
  }
  const kind = t(wizard ? 'item.kind.wizardry' : 'item.kind.damage');
  return [[6, t('item.exc.excellentDamage')], [5, t('item.exc.perLevel', { kind })], [4, t('item.exc.percent', { kind })], [3, t('item.exc.speed')], [2, t('item.exc.life')], [1, t('item.exc.mana')]];
}

/** The MD Shop's gift to a new account: the pieces, one excellent option per part, and off to the vault. */
export const StarterWindow = observer(() => {
  const mobile = useIsMobile();
  const [picks, setPicks] = useState<KitPicks>({});
  const close = () => MuWindows.setOpen(STARTER_WINDOW, false);
  const chrome = useWindowChrome(STARTER_WINDOW, { width: WIDTH, height: HEIGHT, onClose: close });
  if (!MuWindows.isOpen(STARTER_WINDOW)) return null;

  const { family, result, busy } = starter;
  const parts = kitParts(family);
  const chosen = Object.fromEntries(parts.map(part => [part, picks[part] ?? FIRST[part]])) as KitPicks;
  const done = result === 'ok';
  return (
    <section ref={chrome.ref as React.Ref<HTMLElement>} role="dialog" aria-label={t('kit.title')}
      className={`md-starter${mobile ? ' is-mobile' : ''}`} onPointerDown={mobile ? undefined : chrome.onPointerDown}
      style={mobile ? { zIndex: MOBILE_LAYER } : {
        ...chrome.style,
        ...(chrome.anchored ? { left: '50%', top: '50%', transform: `translate(-50%, -50%) scale(${chrome.scale})`, transformOrigin: 'center' } : {}),
      }}>
      <header>
        <div><small>MD Shop</small><h2>{t('kit.title')}</h2></div>
        <button type="button" data-no-drag className="kit-close" onClick={uiClick(close)} aria-label={t('common.close')}>×</button>
      </header>
      <div className="kit-body" data-no-drag>
        <p>{t('kit.intro')}</p>
        <div className="kit-pieces">
          {(KITS[family] ?? []).map(([part, group, num]) => {
            const item = { group, num, lvl: 0, excellentFlags: part === 'arrows' ? 0 : 1 << (chosen[part]! - 1) };
            return <figure key={`${group}-${num}`}><ItemIcon item={item} /><figcaption>{itemDisplayName(item)}</figcaption></figure>;
          })}
        </div>
        {!done && <>
          <h3>{t('kit.pick')}</h3>
          <div className="kit-picks">
            {parts.map(part => (
              <label key={part}>
                <span>{t(`kit.${part}`)}</span>
                <select value={chosen[part]} disabled={busy} onChange={e => setPicks({ ...picks, [part]: Number(e.target.value) })}>
                  {options(part, WIZARDS.includes(family)).map(([number, label]) => <option key={number} value={number}>{label}</option>)}
                </select>
              </label>
            ))}
          </div>
        </>}
      </div>
      <footer data-no-drag>
        {result && <p role="status" className={done ? 'is-good' : ''}>{t(done ? 'kit.done' : result === 'vault' ? 'kit.vault' : 'kit.failed')}</p>}
        {done
          ? <button type="button" onClick={uiClick(close)}>{t('common.close')}</button>
          : <button type="button" disabled={!starter.open || busy} onClick={uiClick(() => claimKit(chosen))}>{t('kit.claim')}</button>}
      </footer>
    </section>
  );
});
