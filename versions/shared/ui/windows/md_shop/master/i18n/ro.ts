import type en from './en';

export default {
  'master.saved': 'Master Reseturi strânse',
  'master.total': 'Făcute în total: {count}',
  'master.need': 'Fiecare 50 de reseturi valorează 1 Master Reset. Următorul cere {resets} reseturi în total, nivelul {level}, {zen} zen și fără PK. Revii la nivelul 1, dar păstrezi reseturile, punctele, obiectele, vrăjile, clasa și Master Level.',
  'master.now': 'Reseturile tale: {resets} din {max}',
  'master.do': 'Fă Master Reset',
  'master.sure': 'Ești sigur? Nu există cale de întoarcere.',
  'master.price': 'Fiecare opțiune costă 1, 2 sau 3 Master Reseturi, după puterea obiectului, cu cel mult 3 opțiuni. Norocul se socotește opțiune.',
  'master.power': 'Fiecare Master Reset făcut, cheltuit sau nu, face personajul cu 1% mai puternic pentru totdeauna la daune, viață și scut, până la 50%. Bonusul tău acum: {count}%.',
  'master.gate': 'În MD Shop, cele mai bune piese +10 ~ +13, cele excelente și aripile de nivel 2 se vând pe monede doar cui a făcut deja 1 - 3 Master Reseturi.',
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
