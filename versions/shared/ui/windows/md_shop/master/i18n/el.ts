import type en from './en';

export default {
  'master.saved': 'Συγκεντρωμένα Master Reset',
  'master.total': 'Έγιναν συνολικά: {count}',
  'master.need': 'Θέλει {resets} reset, επίπεδο {level}, {zen} zen και να μην έχεις PK. Τα reset, το επίπεδο και οι πόντοι γυρίζουν στην αρχή. Αντικείμενα, ξόρκια, κλάση και Master Level μένουν.',
  'master.now': 'Τα reset σου: {resets} από {max}',
  'master.do': 'Κάνε Master Reset',
  'master.sure': 'Είσαι σίγουρος; Δεν υπάρχει επιστροφή.',
  'master.price': '1 Master Reset = 1 αντικείμενο της επιλογής σου με 1 ιδιότητα, 2 = 2 ιδιότητες, 3 = 3 ιδιότητες (το μέγιστο). Η τύχη μετράει ως ιδιότητα.',
  'master.wings': 'Τα φτερά επιπέδου 3 κοστίζουν {count} Master Reset, με έως 3 ιδιότητες.',
  'master.item': 'Όπλα, πανοπλίες, ασπίδες και φτερά έρχονται +15, δαχτυλίδια και μενταγιόν +4.',
  'master.pick': 'Διάλεξε αντικείμενο και τις ιδιότητές του',
  'master.luck': 'Τύχη',
  'master.claim': 'Εξαργύρωση για {count}',
  'master.short': 'Χρειάζεσαι κι άλλα Master Reset',
  'master.ok': 'Έτοιμο! Το αντικείμενο είναι στον σάκο σου.',
  'master.bag': 'Ο σάκος σου είναι γεμάτος. Κάνε χώρο και δοκίμασε ξανά.',
  'master.failed': 'Δεν έγινε. Έλεγξε τις απαιτήσεις, κλείσε τα άλλα παράθυρα και δοκίμασε ξανά.',
} satisfies Partial<Record<keyof typeof en, string>>;
