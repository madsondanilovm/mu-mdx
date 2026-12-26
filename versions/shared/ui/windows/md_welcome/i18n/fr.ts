import type en from './en';

export default {
  'welcome.title': 'Bienvenue sur MU MDx !',
  'welcome.language': 'Choisissez votre langue',
  'welcome.discord': 'Questions, bugs, événements et joueurs avec qui chasser : rejoignez le Discord du jeu.',
  'welcome.more': 'EN SAVOIR PLUS : cliquez sur {tab}, à gauche de l\'écran.',
  'welcome.start': 'Commencer à jouer',
} satisfies Partial<Record<keyof typeof en, string>>;
