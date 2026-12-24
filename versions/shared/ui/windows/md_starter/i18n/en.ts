const en = {
  'kit.title': 'Starter kit',
  'kit.intro': 'A gift from the MD Shop for your first character: a basic excellent +0 set of your class, with weapon, ring and pendant. It goes straight to your vault.',
  'kit.pick': 'Choose one excellent option for each part',
  'kit.weapon': 'Weapon',
  'kit.armor': 'Set',
  'kit.shield': 'Shield',
  'kit.ring': 'Ring',
  'kit.pendant': 'Pendant',
  'kit.claim': 'Send to my vault',
  'kit.done': 'Done! Talk to the vault keeper in town to take your kit.',
  'kit.vault': 'Your vault is full. Free some space and try again.',
  'kit.failed': 'It did not work. Close the other windows and try again.',
};

export default en;

declare module '@/i18n' {
  interface TextOwners {
    'versions/shared/ui/windows/md_starter': typeof en;
  }
}
