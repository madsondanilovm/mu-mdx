import type en from './en';

export default {
  'master.saved': 'Gesammelte Master Resets',
  'master.total': 'Insgesamt gemacht: {count}',
  'master.need': 'Verlangt {resets} Resets, Stufe {level}, {zen} Zen und keinen PK. Resets, Stufe und Punkte beginnen von vorn. Gegenstände, Zauber, Klasse und Master Level bleiben.',
  'master.now': 'Deine Resets: {resets} von {max}',
  'master.do': 'Master Reset machen',
  'master.sure': 'Bist du sicher? Es gibt kein Zurück.',
  'master.price': '1 Master Reset = 1 Gegenstand deiner Wahl mit 1 Option, 2 = 2 Optionen, 3 = 3 Optionen (das Maximum). Glück zählt als Option.',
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
