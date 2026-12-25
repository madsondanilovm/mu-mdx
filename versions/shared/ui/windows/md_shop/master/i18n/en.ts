const en = {
  'master.saved': 'Saved Master Resets',
  'master.total': 'Done in all: {count}',
  'master.need': 'Needs {resets} resets, level {level}, {zen} zen and no PK. Your resets, level and points go back to the start. Items, spells, class and Master Level stay.',
  'master.now': 'Your resets: {resets} of {max}',
  'master.do': 'Do the Master Reset',
  'master.sure': 'Are you sure? There is no way back.',
  'master.price': '1 Master Reset = 1 item of your choice with 1 option, 2 = 2 options, 3 = 3 options (the most). Luck counts as an option.',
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
