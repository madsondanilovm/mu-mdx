import type en from './en';

export default {
  'master.saved': 'Master Resets accumulés',
  'master.total': 'Faits au total : {count}',
  'master.need': 'Tous les 50 resets valent 1 Master Reset. Le prochain demande {resets} resets au total, le niveau {level}, {zen} zen et aucun PK. Vous revenez au niveau 1, mais vous gardez vos resets, points, objets, sorts, classe et Master Level.',
  'master.now': 'Vos resets : {resets} sur {max}',
  'master.do': 'Faire le Master Reset',
  'master.sure': 'Êtes-vous sûr ? C\'est sans retour.',
  'master.price': 'Chaque option coûte 1, 2 ou 3 Master Resets, selon la force de l\'objet, avec 3 options au maximum. La chance compte comme une option.',
  'master.power': 'Chaque Master Reset fait, dépensé ou non, rend le personnage 1 % plus fort pour toujours en dégâts, vie et bouclier, jusqu\'à 50 %. Votre bonus actuel : {count} %.',
  'master.gate': 'Au MD Shop, les meilleures pièces +10 ~ +13, les excellentes et les ailes de niveau 2 ne se vendent contre des pièces qu\'à ceux qui ont déjà fait 1 à 3 Master Resets.',
  'master.wings': 'Les ailes de niveau 3 coûtent {count} Master Resets, avec jusqu\'à 3 options.',
  'master.item': 'Armes, armures, boucliers et ailes arrivent à +15, anneaux et pendentifs à +4.',
  'master.pick': 'Choisissez un objet et ses options',
  'master.luck': 'Chance',
  'master.claim': 'Échanger contre {count}',
  'master.short': 'Il vous manque des Master Resets',
  'master.ok': 'C\'est fait ! L\'objet est dans votre inventaire.',
  'master.bag': 'Votre inventaire est plein. Libérez de la place et réessayez.',
  'master.failed': 'Cela n\'a pas marché. Vérifiez les conditions, fermez les autres fenêtres et réessayez.',
} satisfies Partial<Record<keyof typeof en, string>>;
