import type en from './en';

export default {
  'master.saved': 'Master Reseturi strânse',
  'master.total': 'Făcute în total: {count}',
  'master.need': 'Cere {resets} reseturi, nivelul {level}, {zen} zen și fără PK. Reseturile, nivelul și punctele revin la început. Obiectele, vrăjile, clasa și Master Level rămân.',
  'master.now': 'Reseturile tale: {resets} din {max}',
  'master.do': 'Fă Master Reset',
  'master.sure': 'Ești sigur? Nu există cale de întoarcere.',
  'master.price': '1 Master Reset = 1 obiect la alegere cu 1 opțiune, 2 = 2 opțiuni, 3 = 3 opțiuni (maximum). Norocul contează ca opțiune.',
  'master.wings': 'Aripile de nivel 3 costă {count} Master Reseturi, cu până la 3 opțiuni.',
  'master.item': 'Armele, armurile, scuturile și aripile vin la +15, inelele și pandantivele la +4.',
  'master.pick': 'Alege un obiect și opțiunile lui',
  'master.luck': 'Noroc',
  'master.claim': 'Schimbă pentru {count}',
  'master.short': 'Îți lipsesc Master Reseturi',
  'master.ok': 'Gata! Obiectul este în inventarul tău.',
  'master.bag': 'Inventarul tău este plin. Eliberează spațiu și încearcă din nou.',
  'master.failed': 'Nu a mers. Verifică cerințele, închide celelalte ferestre și încearcă din nou.',
} satisfies Partial<Record<keyof typeof en, string>>;
