import './style.less';
import { observer } from 'mobx-react-lite';
import { MuWindows } from '@/controllers/interface/windowManager';
import { MuItemWindow } from '@/controllers/interface/components/mu_window';
import { InventoryConstants } from '@/core/inventoryConstants';
import { uiClick } from '@/controllers/sound/sfx';
import { t } from '@/i18n';
import { Economy } from '@/modules/economy/economy';
import { Hero } from '@/modules/hero';
import { Bag } from '@/modules/inventory';
import { StorageKind } from '@/modules/inventory/itemStorage';
import { isConsumable } from '@/modules/inventory/consumable';
import { isUpgradeJewel } from '@/modules/inventory/jewelUpgrade';
import { QuickItemActions } from '@/modules/inventory/quickItemActions';
import { MOST_EXTENSIONS } from '@/modules/mdx_vaults/vaults';
import { equipDestination } from '@/controllers/item_rules';
import { ItemGrid } from '../../components/item_grid';

const ID = 'inventory_ext';
const ROWS = InventoryConstants.RowsOfOneExtension;
const COLUMNS = InventoryConstants.RowSize;
const GRID_X = 15;
/** A sheet every 88 px: its 80 and a gap, so that no item seems to fit across two. */
const sheetTop = (sheet: number) => 40 + sheet * 88;

/** A right click: into the open storage, else used, else worn, as in the bag. */
function use(slot: number): void {
  const item = Hero.items[slot];
  if (!item) return;
  const target = Economy.autoMoveTarget;
  if (target !== null) {
    if (target === StorageKind.ChaosMachine && !Economy.mixAccepts(item)) return;
    Bag.autoMoveItem(StorageKind.Inventory, slot, target);
    return;
  }
  if (Bag.learnSkillItem(slot)) return;
  if (isConsumable(item)) {
    Bag.consumeItemRequest(slot);
    return;
  }
  const worn = equipDestination(item, Hero.items);
  if (worn < 0) return;
  Bag.pickInventoryItem(slot);
  Bag.placePickedItem(worn);
}

/** `CNewUIInventoryExtension`, in our words: the up to four sheets of 32 squares the Inventory Expansion opens, beside the bag. */
export const InventoryExtension = observer(() => {
  if (!MuWindows.isOpen(ID) || !MuWindows.isOpen('inventory')) return null;
  const open = Hero.inventoryExtensions;
  const close = () => MuWindows.setOpen(ID, false);
  return (
    <MuItemWindow id={ID} className="inventory-ext" column={1} label={t('inventoryExt.title')} onClose={close}>
      <div className="window-title">{t('inventoryExt.title')}</div>
      <button type="button" className="head-close" data-no-drag="true" aria-label={t('common.close')} onClick={uiClick(close)} />
      {Array.from({ length: MOST_EXTENSIONS }, (_, sheet) => (sheet < open ? (
        <ItemGrid
          key={sheet}
          items={Hero.items}
          columns={COLUMNS}
          rows={ROWS}
          offset={InventoryConstants.FirstExtensionItemSlotIndex + sheet * ROWS * COLUMNS}
          left={GRID_X}
          top={sheetTop(sheet)}
          disabled={!!Bag.pendingItemMove}
          tooltipContext="inventory"
          dropTint={Bag.pickedItem ? 'ok' : 'none'}
          onPick={slot => Bag.pickInventoryItem(slot)}
          onPlace={slot => Bag.placePickedItem(slot)}
          onDropOn={slot => !!Bag.pickedItem && isUpgradeJewel(Bag.pickedItem.item) && slot !== Bag.pickedItem.fromSlot && Bag.applyPickedJewel(slot)}
          onUse={use}
          onQuickAction={slot => QuickItemActions.fromInventory(slot)}
        />
      ) : (
        <div key={sheet} className="ext-locked" style={{ left: GRID_X, top: sheetTop(sheet) }}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 7V5a4 4 0 0 1 8 0v2M3 7h10v7H3z" /></svg>
          <span>{t('inventoryExt.locked')}</span>
        </div>
      )))}
    </MuItemWindow>
  );
});
