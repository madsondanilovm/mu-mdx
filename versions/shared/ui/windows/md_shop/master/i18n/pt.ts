import type en from './en';

export default {
  'master.saved': 'Master Resets acumulados',
  'master.total': 'Feitos no total: {count}',
  'master.need': 'Cada 50 resets valem 1 Master Reset. O seu próximo pede {resets} resets no total, nível {level}, {zen} de zen e estar sem PK. Você volta ao nível 1, mas seus resets, pontos, itens, magias, classe e Master Level ficam.',
  'master.now': 'Seus resets: {resets} de {max}',
  'master.do': 'Fazer o Master Reset',
  'master.sure': 'Tem certeza? Não tem volta.',
  'master.price': 'Cada opcional custa 1, 2 ou 3 Master Resets, conforme a força do item, com no máximo 3 opcionais. Sorte conta como opcional.',
  'master.power': 'Cada Master Reset feito, gasto ou não, deixa o personagem 1% mais forte para sempre em dano, vida e escudo, até 50%. Seu bônus agora: {count}%.',
  'master.gate': 'No MD Shop, as melhores peças +10 ~ +13, as excelentes e as asas level 2 só são vendidas por moedas a quem já fez de 1 a 3 Master Resets.',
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
