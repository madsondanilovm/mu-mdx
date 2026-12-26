const en = {
  'welcome.title': 'Welcome to MU MDx!',
  'welcome.language': 'Choose your language',
  'welcome.discord': 'Questions, bugs, events and players to hunt with: join the game\'s Discord.',
  'welcome.more': 'LEARN MORE: click {tab}, on the left of the screen.',
  'welcome.start': 'Start playing',
};

export default en;

declare module '@/i18n' {
  interface TextOwners {
    'versions/shared/ui/windows/md_welcome': typeof en;
  }
}
