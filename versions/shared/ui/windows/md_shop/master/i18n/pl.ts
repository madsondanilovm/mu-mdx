import type en from './en';

export default {
  'master.saved': 'Zebrane Master Resety',
  'master.total': 'Zrobione łącznie: {count}',
  'master.need': 'Wymaga {resets} resetów, poziomu {level}, {zen} zen i braku PK. Resety, poziom i punkty wracają do początku. Przedmioty, zaklęcia, klasa i Master Level zostają.',
  'master.now': 'Twoje resety: {resets} z {max}',
  'master.do': 'Zrób Master Reset',
  'master.sure': 'Na pewno? Nie ma odwrotu.',
  'master.price': '1 Master Reset = 1 wybrany przedmiot z 1 opcją, 2 = 2 opcje, 3 = 3 opcje (maksimum). Szczęście liczy się jako opcja.',
  'master.wings': 'Skrzydła 3 poziomu kosztują {count} Master Resetów, z maksymalnie 3 opcjami.',
  'master.item': 'Broń, zbroje, tarcze i skrzydła są +15, pierścienie i wisiorki +4.',
  'master.pick': 'Wybierz przedmiot i jego opcje',
  'master.luck': 'Szczęście',
  'master.claim': 'Wymień za {count}',
  'master.short': 'Brakuje ci Master Resetów',
  'master.ok': 'Gotowe! Przedmiot jest w twoim ekwipunku.',
  'master.bag': 'Ekwipunek jest pełny. Zwolnij miejsce i spróbuj ponownie.',
  'master.failed': 'Nie udało się. Sprawdź wymagania, zamknij inne okna i spróbuj ponownie.',
} satisfies Partial<Record<keyof typeof en, string>>;
