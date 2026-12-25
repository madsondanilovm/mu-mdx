import type en from './en';

export default {
  'kit.title': 'Başlangıç seti',
  'kit.intro': 'İlk karakterin için MD Shop\'tan hediye: sınıfına ait temel mükemmel +0 set, silah, yüzük ve kolye ile. Doğrudan depona gider.',
  'kit.pick': 'Her parça için bir mükemmel özellik seç',
  'kit.weapon': 'Silah',
  'kit.armor': 'Set',
  'kit.shield': 'Kalkan',
  'kit.ring': 'Yüzük',
  'kit.pendant': 'Kolye',
  'kit.claim': 'Depoma gönder',
  'kit.done': 'Tamam! Setini almak için şehirdeki depo görevlisiyle konuş.',
  'kit.vault': 'Depon dolu. Yer aç ve tekrar dene.',
  'kit.failed': 'Olmadı. Diğer pencereleri kapat ve tekrar dene.',
} satisfies Partial<Record<keyof typeof en, string>>;
