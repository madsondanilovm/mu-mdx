import type en from './en';

export default {
  'kit.title': 'Kit de iniciante',
  'kit.intro': 'Um presente do MD Shop para seu primeiro personagem: um set básico excelente +0 da sua classe, com arma, anel e pendant. Vai direto para o seu baú.',
  'kit.pick': 'Escolha um adicional excelente para cada parte',
  'kit.weapon': 'Arma',
  'kit.armor': 'Set',
  'kit.shield': 'Escudo',
  'kit.ring': 'Anel',
  'kit.pendant': 'Pendant',
  'kit.claim': 'Enviar para o meu baú',
  'kit.done': 'Pronto! Fale com o guarda do baú na cidade para pegar seu kit.',
  'kit.vault': 'Seu baú está cheio. Libere espaço e tente de novo.',
  'kit.failed': 'Não deu certo. Feche as outras janelas e tente de novo.',
} satisfies Partial<Record<keyof typeof en, string>>;
