import type en from './en';

export default {
  'master.saved': 'Gesammelte Master Resets',
  'master.total': 'Insgesamt gemacht: {count}',
  'master.need': 'Je 50 Resets sind 1 Master Reset wert. Dein nächster braucht insgesamt {resets} Resets, Level {level}, {zen} Zen und keinen PK. Du kehrst auf Level 1 zurück, behältst aber Resets, Punkte, Gegenstände, Zauber, Klasse und Master Level.',
  'master.now': 'Deine Resets: {resets} von {max}',
  'master.do': 'Master Reset machen',
  'master.sure': 'Bist du sicher? Es gibt kein Zurück.',
  'master.price': 'Jede Option kostet 1, 2 oder 3 Master Resets, je nach Stärke des Gegenstands, höchstens 3 Optionen. Glück zählt als Option.',
  'master.power': 'Jeder gemachte Master Reset, ausgegeben oder nicht, macht den Charakter für immer 1 % stärker bei Schaden, Leben und Schild, bis 50 %. Dein Bonus jetzt: {count} %.',
  'master.gate': 'Im MD Shop gibt es die besten +10 ~ +13-Teile, exzellente Teile und Flügel der Stufe 2 für Münzen nur für Spieler, die schon 1 bis 3 Master Resets gemacht haben.',
  'master.wings': 'Flügel der Stufe 3 kosten {count} Master Resets, mit bis zu 3 Optionen.',
  'master.item': 'Waffen, Rüstungen, Schilde und Flügel kommen auf +15, Ringe und Anhänger auf +4.',
  'master.pick': 'Wähle einen Gegenstand und seine Optionen',
  'master.luck': 'Glück',
  'master.claim': 'Für {count} einlösen',
  'master.short': 'Dir fehlen Master Resets',
  'master.ok': 'Fertig! Der Gegenstand ist in deinem Inventar.',
  'master.bag': 'Dein Inventar ist voll. Schaffe Platz und versuche es erneut.',
  'master.failed': 'Es hat nicht geklappt. Prüfe die Bedingungen, schließe die anderen Fenster und versuche es erneut.',
} satisfies Partial<Record<keyof typeof en, string>>;
