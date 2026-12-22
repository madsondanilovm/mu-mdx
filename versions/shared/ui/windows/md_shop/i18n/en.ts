const en = {
  'mdShop.title': 'MU MDX Shop',
  'mdShop.subtitle': 'Premium catalogue',
  'mdShop.preview': 'Catalogue preview. Purchases and payment are not available yet.',
  'mdShop.all': 'All',
  'mdShop.buffs': 'Buffs',
  'mdShop.vip': 'VIP',
  'mdShop.strength': 'Greater Strength',
  'mdShop.strengthDesc': 'Planned strength buff.',
  'mdShop.defense': 'Greater Defense',
  'mdShop.defenseDesc': 'Planned defense buff.',
  'mdShop.vip7': 'VIP 7 days',
  'mdShop.vip30': 'VIP 30 days',
  'mdShop.vipDesc': 'Planned VIP membership.',
  'mdShop.close': 'Close',
};
export default en;
declare module '@/i18n' {
  interface TextOwners {
    'versions/shared/ui/windows/md_shop': typeof en;
  }
}
