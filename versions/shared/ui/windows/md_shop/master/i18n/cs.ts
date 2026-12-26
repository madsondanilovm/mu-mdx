import type en from './en';

export default {
  'master.saved': 'Nastřádané Master Resety',
  'master.total': 'Celkem provedeno: {count}',
  'master.need': 'Každých 50 resetů má hodnotu 1 Master Resetu. Další vyžaduje celkem {resets} resetů, úroveň {level}, {zen} zenu a žádné PK. Vrátíš se na úroveň 1, ale resety, body, předměty, kouzla, třída i Master Level ti zůstanou.',
  'master.now': 'Tvé resety: {resets} z {max}',
  'master.do': 'Provést Master Reset',
  'master.sure': 'Opravdu? Není cesty zpět.',
  'master.price': 'Každá volba stojí 1, 2 nebo 3 Master Resety podle síly předmětu, nejvýš 3 volby. Štěstí se počítá jako volba.',
  'master.power': 'Každý udělaný Master Reset, utracený či ne, navždy zesílí postavu o 1 % v poškození, životě a štítu, až do 50 %. Tvůj bonus teď: {count} %.',
  'master.gate': 'V MD Shopu se nejlepší kusy +10 ~ +13, excelentní kusy a křídla úrovně 2 prodávají za mince jen tomu, kdo už udělal 1 až 3 Master Resety.',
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
