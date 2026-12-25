import { observer } from 'mobx-react-lite';
import { itemDisplayName } from '@/controllers/interface/itemTooltip';
import { classCanUse, equipSlots, itemDef } from '@/controllers/item_rules';
import type { Item } from '@/ecs/world';
import { t, type TextKey } from '@/i18n';
import { Hero } from '@/modules/hero';
import { heroDerivedStats } from '../_shared/hero_derived_stats';
import { number } from './parts';

type Stats = ReturnType<typeof heroDerivedStats>;
const ROWS: readonly [key: TextKey, value: (s: Stats) => number, shown: (s: Stats) => string][] = [
  ['mdShop.c.damage', s => s.damageMin + s.damageMax, s => `${number(s.damageMin)} - ${number(s.damageMax)}`],
  ['mdShop.c.magic', s => s.wizardryMin + s.wizardryMax + 2 * (s.staffRate ?? 0), s => `${number(s.wizardryMin)} - ${number(s.wizardryMax)}${s.staffRate ? ` (+${number(s.staffRate)})` : ''}`],
  ['mdShop.c.defense', s => s.defense, s => number(s.defense)],
  ['mdShop.c.attackRate', s => s.attackRate, s => number(s.attackRate)],
  ['mdShop.c.defenseRate', s => s.defenseRate, s => number(s.defenseRate)],
];

/** The hero as he is against the hero with `item` in the place of what he wears there. */
export const Compare = observer(({ item }: { item: Item }) => {
  const slots = equipSlots(item);
  if (!slots.length) return null;
  const def = itemDef(item.group, item.num);
  if (def && !classCanUse(def, Hero.heroStats())) return <p className="mds-compare is-no">{t('mdShop.cannotWear')}</p>;
  // Like for like in a pair of slots, then a weapon for the weapon (never for the shield), then the free one.
  const isWeapon = (group = -1) => group >= 0 && group <= 5;
  const slot = slots.find(s => Hero.items[s]?.group === item.group)
    ?? slots.find(s => isWeapon(item.group) && isWeapon(Hero.items[s]?.group))
    ?? slots.find(s => !Hero.items[s]) ?? slots[0];
  const worn = Hero.items[slot];
  const before = heroDerivedStats(Hero.items);
  const after = heroDerivedStats(Hero.items.map((other, i) => (i === slot ? item : other)));
  const rows = ROWS.filter(([, value]) => value(before) !== value(after));
  return (
    <section className="mds-compare">
      <h4>{t('mdShop.compare')}</h4>
      <p>{worn ? t('mdShop.wearing', { item: itemDisplayName(worn) }) : t('mdShop.nothingWorn')}</p>
      <dl>
        {rows.map(([key, value, shown]) => {
          const up = value(after) > value(before);
          return [
            <dt key={key}>{t(key)}</dt>,
            <dd key={`${key}-is`} className={up ? 'is-up' : 'is-down'}><span>{shown(before)}</span><i aria-hidden="true">{up ? '▲' : '▼'}</i><b>{shown(after)}</b></dd>,
          ];
        })}
      </dl>
    </section>
  );
});
