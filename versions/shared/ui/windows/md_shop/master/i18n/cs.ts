import type en from './en';

export default {
  'master.saved': 'Nastřádané Master Resety',
  'master.total': 'Celkem provedeno: {count}',
  'master.need': 'Vyžaduje {resets} resetů, úroveň {level}, {zen} zenu a žádné PK. Resety, úroveň a body se vrátí na začátek. Předměty, kouzla, povolání a Master Level zůstanou.',
  'master.now': 'Tvé resety: {resets} z {max}',
  'master.do': 'Provést Master Reset',
  'master.sure': 'Opravdu? Není cesty zpět.',
  'master.price': '1 Master Reset = 1 předmět podle výběru s 1 vlastností, 2 = 2 vlastnosti, 3 = 3 vlastnosti (maximum). Štěstí se počítá jako vlastnost.',
  'master.wings': 'Křídla 3. úrovně stojí {count} Master Resetů, až se 3 vlastnostmi.',
  'master.item': 'Zbraně, zbroje, štíty a křídla jsou +15, prsteny a přívěsky +4.',
  'master.pick': 'Vyber předmět a jeho vlastnosti',
  'master.luck': 'Štěstí',
  'master.claim': 'Vyměnit za {count}',
  'master.short': 'Chybí ti Master Resety',
  'master.ok': 'Hotovo! Předmět je v tvém inventáři.',
  'master.bag': 'Inventář je plný. Uvolni místo a zkus to znovu.',
  'master.failed': 'Nepovedlo se. Zkontroluj podmínky, zavři ostatní okna a zkus to znovu.',
} satisfies Partial<Record<keyof typeof en, string>>;
