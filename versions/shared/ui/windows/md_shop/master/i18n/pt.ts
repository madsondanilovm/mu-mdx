import type en from './en';

export default {
  'master.saved': 'Master Resets acumulados',
  'master.total': 'Feitos no total: {count}',
  'master.need': 'Pede {resets} resets, nível {level}, {zen} de zen e estar sem PK. Seus resets, nível e pontos voltam ao início. Itens, magias, classe e Master Level ficam.',
  'master.now': 'Seus resets: {resets} de {max}',
  'master.do': 'Fazer o Master Reset',
  'master.sure': 'Tem certeza? Não tem volta.',
  'master.price': '1 Master Reset = 1 item à sua escolha com 1 opcional, 2 = 2 opcionais, 3 = 3 opcionais (o máximo). Sorte conta como opcional.',
  'master.wings': 'Asa level 3 custa {count} Master Resets, com até 3 opcionais.',
  'master.item': 'Armas, armaduras, escudos e asas vêm +15; anéis e pendants vêm +4.',
  'master.pick': 'Escolha um item e os opcionais',
  'master.luck': 'Sorte',
  'master.claim': 'Resgatar por {count}',
  'master.short': 'Faltam Master Resets',
  'master.ok': 'Pronto! O item está no seu inventário.',
  'master.bag': 'Seu inventário está cheio. Libere espaço e tente de novo.',
  'master.failed': 'Não deu certo. Confira os requisitos, feche as outras janelas e tente de novo.',
} satisfies Partial<Record<keyof typeof en, string>>;
