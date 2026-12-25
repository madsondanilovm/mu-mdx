import type en from './en';

export default {
  'master.saved': 'Master Reset accumulati',
  'master.total': 'Fatti in tutto: {count}',
  'master.need': 'Servono {resets} reset, livello {level}, {zen} zen e nessun PK. Reset, livello e punti tornano all\'inizio. Oggetti, magie, classe e Master Level restano.',
  'master.now': 'I tuoi reset: {resets} di {max}',
  'master.do': 'Fai il Master Reset',
  'master.sure': 'Sei sicuro? Non si torna indietro.',
  'master.price': '1 Master Reset = 1 oggetto a scelta con 1 opzione, 2 = 2 opzioni, 3 = 3 opzioni (il massimo). La fortuna conta come opzione.',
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
