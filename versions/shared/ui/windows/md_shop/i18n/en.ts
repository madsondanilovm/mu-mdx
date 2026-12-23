const en = {
  'mdShop.title': 'MD Shop',
  'mdShop.helpers': 'Helpers',
  'mdShop.traps': 'Traps',
  'mdShop.demon': 'Demon',
  'mdShop.demonDesc': 'A summoned helper for 10 minutes. Planned.',
  'mdShop.angel': 'Angel',
  'mdShop.angelDesc': 'A summoned helper for 10 minutes. Planned.',
  'mdShop.divine': 'Divine light',
  'mdShop.divineDesc': 'Follows you for 10 minutes. Planned bonus of 50% damage and defense.',
  'mdShop.wall': 'Trap wall',
  'mdShop.wallDesc': 'Drop to summon a snow wall for 10 seconds. Planned.',
  'mdShop.freeze': 'Freeze trap',
  'mdShop.freezeDesc': 'Freezes an opponent who steps on it for up to 10 seconds. Planned.',
  'mdShop.thaw': 'Thaw potion',
  'mdShop.thawDesc': 'Removes the freeze effect. Planned.',
  'mdShop.fire': 'Fire trap',
  'mdShop.fireDesc': 'Burns an opponent for 10 seconds. Planned.',
  'mdShop.water': 'Water',
  'mdShop.waterDesc': 'Extinguishes the burning effect. Planned.',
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
