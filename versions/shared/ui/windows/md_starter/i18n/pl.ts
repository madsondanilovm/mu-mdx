import type en from './en';

export default {
  'kit.title': 'Zestaw startowy',
  'kit.intro': 'Prezent od MD Shop dla twojej pierwszej postaci: podstawowy doskonały zestaw +0 twojej klasy z bronią, pierścieniem i wisiorkiem. Trafia prosto do magazynu.',
  'kit.pick': 'Wybierz jedną doskonałą opcję dla każdej części',
  'kit.weapon': 'Broń',
  'kit.armor': 'Zestaw',
  'kit.shield': 'Tarcza',
  'kit.ring': 'Pierścień',
  'kit.pendant': 'Wisiorek',
  'kit.claim': 'Wyślij do mojego magazynu',
  'kit.done': 'Gotowe! Porozmawiaj ze strażnikiem magazynu w mieście, aby odebrać zestaw.',
  'kit.vault': 'Magazyn jest pełny. Zwolnij miejsce i spróbuj ponownie.',
  'kit.failed': 'Nie udało się. Zamknij inne okna i spróbuj ponownie.',
} satisfies Partial<Record<keyof typeof en, string>>;
