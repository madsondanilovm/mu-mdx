import type en from './en';

export default {
  'master.saved': 'Zebrane Master Resety',
  'master.total': 'Zrobione łącznie: {count}',
  'master.need': 'Każde 50 resetów jest warte 1 Master Reset. Następny wymaga łącznie {resets} resetów, poziomu {level}, {zen} zen i braku PK. Wracasz na poziom 1, ale zachowujesz resety, punkty, przedmioty, czary, klasę i Master Level.',
  'master.now': 'Twoje resety: {resets} z {max}',
  'master.do': 'Zrób Master Reset',
  'master.sure': 'Na pewno? Nie ma odwrotu.',
  'master.price': 'Każda opcja kosztuje 1, 2 lub 3 Master Resety, zależnie od siły przedmiotu, najwyżej 3 opcje. Szczęście liczy się jako opcja.',
  'master.power': 'Każdy zrobiony Master Reset, wydany czy nie, czyni postać na stałe o 1% silniejszą w obrażeniach, życiu i tarczy, do 50%. Twój bonus teraz: {count}%.',
  'master.gate': 'W MD Shop najlepsze części +10 ~ +13, doskonałe części i skrzydła poziomu 2 są za monety tylko dla tych, którzy zrobili już od 1 do 3 Master Resetów.',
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
