import type en from './en';

export default {
  'master.saved': 'Master Reset accumulati',
  'master.total': 'Fatti in tutto: {count}',
  'master.need': 'Ogni 50 reset valgono 1 Master Reset. Il prossimo richiede {resets} reset in totale, livello {level}, {zen} zen e nessun PK. Torni al livello 1, ma conservi reset, punti, oggetti, magie, classe e Master Level.',
  'master.now': 'I tuoi reset: {resets} di {max}',
  'master.do': 'Fai il Master Reset',
  'master.sure': 'Sei sicuro? Non si torna indietro.',
  'master.price': 'Ogni opzione costa 1, 2 o 3 Master Reset, secondo la forza dell\'oggetto, con 3 opzioni al massimo. La fortuna conta come opzione.',
  'master.power': 'Ogni Master Reset fatto, speso o no, rende il personaggio più forte dell\'1% per sempre in danno, vita e scudo, fino al 50%. Il tuo bonus ora: {count}%.',
  'master.gate': 'Nel MD Shop i migliori pezzi +10 ~ +13, gli eccellenti e le ali di livello 2 si vendono per monete solo a chi ha già fatto da 1 a 3 Master Reset.',
  'master.wings': 'Le ali di livello 3 costano {count} Master Reset, con fino a 3 opzioni.',
  'master.item': 'Armi, armature, scudi e ali arrivano a +15, anelli e ciondoli a +4.',
  'master.pick': 'Scegli un oggetto e le sue opzioni',
  'master.luck': 'Fortuna',
  'master.claim': 'Riscatta per {count}',
  'master.short': 'Ti mancano Master Reset',
  'master.ok': 'Fatto! L\'oggetto è nel tuo inventario.',
  'master.bag': 'Il tuo inventario è pieno. Libera spazio e riprova.',
  'master.failed': 'Non ha funzionato. Controlla i requisiti, chiudi le altre finestre e riprova.',
} satisfies Partial<Record<keyof typeof en, string>>;
