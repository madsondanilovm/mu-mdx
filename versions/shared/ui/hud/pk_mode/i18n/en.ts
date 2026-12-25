const en = {
  'pk.mode': 'PK mode',
  'pk.hint': 'On: you attack other players without holding Ctrl. Your party is safe.',
};

export default en;

declare module '@/i18n' {
  interface TextOwners {
    'versions/shared/ui/hud/pk_mode': typeof en;
  }
}
