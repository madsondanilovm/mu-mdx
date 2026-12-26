const en = {
  'master.saved': 'Saved Master Resets',
  'master.total': 'Done in all: {count}',
  'master.need': 'Every 50 resets are worth 1 Master Reset. Your next one needs {resets} resets in all, level {level}, {zen} zen and no PK. You go back to level 1, but your resets, points, items, spells, class and Master Level stay.',
  'master.now': 'Your resets: {resets} of {max}',
  'master.do': 'Do the Master Reset',
  'master.sure': 'Are you sure? There is no way back.',
  'master.price': 'Each option costs 1, 2 or 3 Master Resets, by how strong the item is, with 3 options at most. Luck counts as an option.',
  'master.power': 'Each Master Reset you do, spent or not, makes the character 1% stronger for good in damage, life and shield, up to 50%. Your bonus now: {count}%.',
  'master.gate': 'In the MD Shop, the best +10 ~ +13 pieces, excellent pieces and level 2 wings are sold for coins only to who has already done 1 to 3 Master Resets.',
  'master.wings': 'Level 3 wings cost {count} Master Resets, with up to 3 options.',
  'master.item': 'Weapons, armor, shields and wings come at +15, rings and pendants at +4.',
  'master.pick': 'Choose an item and its options',
  'master.luck': 'Luck',
  'master.claim': 'Redeem for {count}',
  'master.short': 'You need more Master Resets',
  'master.ok': 'Done! The item is in your bag.',
  'master.bag': 'Your bag is full. Free some space and try again.',
  'master.failed': 'It did not work. Check the requirements, close the other windows and try again.',
};

export default en;

declare module '@/i18n' {
  interface TextOwners {
    'versions/shared/ui/windows/md_shop/master': typeof en;
  }
}
