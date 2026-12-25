import type en from './en';

export default {
  'kit.title': 'Kit de départ',
  'kit.intro': 'Un cadeau du MD Shop pour votre premier personnage : un set excellent de base +0 de votre classe, avec arme, anneau et pendentif. Il va directement dans votre coffre.',
  'kit.pick': 'Choisissez une option excellente pour chaque partie',
  'kit.weapon': 'Arme',
  'kit.armor': 'Set',
  'kit.shield': 'Bouclier',
  'kit.ring': 'Anneau',
  'kit.pendant': 'Pendentif',
  'kit.claim': 'Envoyer dans mon coffre',
  'kit.done': 'C\'est fait ! Parlez au gardien du coffre en ville pour prendre votre kit.',
  'kit.vault': 'Votre coffre est plein. Libérez de la place et réessayez.',
  'kit.failed': 'Cela n\'a pas marché. Fermez les autres fenêtres et réessayez.',
} satisfies Partial<Record<keyof typeof en, string>>;
