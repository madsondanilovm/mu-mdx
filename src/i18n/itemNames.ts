/**
 * Item names a shipped language pack gets wrong.
 *
 * `Data/Local/<pack>/item_<lang>.bmd` is Webzen's own table and it is what the
 * player reads, so a bad name there is on screen for good. The names below
 * replace single records of it, the way `packRepairs.ts` replaces single words
 * of the quest prose: data, keyed `"group/index"` exactly as `tools/packs/`
 * keys its own tables, read by `controllers/assets/mu/itemNameFile.ts` before the pack.
 *
 * Nothing else is touched - an item keeps its slot, its stats and the English
 * `ItemName` everything in the code still keys on.
 */

export type ItemNameFixes = Readonly<Record<string, string>>;

// ---- Spanish (`Data/Local/Spn`) --------------------------------------------

/**
 * The pack was translated in two passes and they disagree. The first one read
 * "scroll" as a roll of paper and wrote *Rollo*; the second, which did the
 * Season 3+ skills, wrote *Pergamino* - the word every Spanish-speaking server
 * and guide uses for a spell scroll. Everything is brought onto *Pergamino*.
 *
 * The rest is damage: names cut off by the 30-byte field, a handful of typos,
 * and a few records that disagree with the rest of their own set. The skill
 * halves of the scroll names are left exactly as `skill_spn.bmd` spells them,
 * because the tooltip prints that name one line below ("Enseña: Veneno").
 */
export const SPANISH_ITEM_NAMES: ItemNameFixes = {
  // --- scrolls: Rollo -> Pergamino --------------------------------------
  '12/21': 'Pergamino de Explosión de Fuego',
  '12/22': 'Pergamino de Invocación',
  '12/23': 'Pergamino de Daño Crítico',
  '12/24': 'Pergamino de Chispa Eléctrica',
  '12/35': 'Pergamino de Alarido de Fuego',
  '12/48': 'Pergamino de Diseier Caótico',
  '13/16': 'Pergamino de Arcángel',
  '13/49': 'Pergamino Antiguo',
  '13/51': 'Pergamino de Sangre',
  '13/103': 'Pergamino EXP de Participación',
  '14/10': 'Pergamino del Portal del Pueblo',
  '14/23': 'Pergamino del Emperador',
  '14/72': 'Pergamino de Rapidez',
  '14/73': 'Pergamino de Defensa',
  '14/74': 'Pergamino de Ira',
  '14/75': 'Pergamino de Magia',
  '14/76': 'Pergamino de Salud',
  '14/77': 'Pergamino de Maná',
  '14/97': 'Pergamino de Batalla',
  '14/98': 'Pergamino de Fuerza',
  '14/140': 'Pergamino de Curación',
  '15/0': 'Pergamino de Veneno',
  '15/1': 'Pergamino de Meteorito',
  '15/2': 'Pergamino de Relámpago',
  '15/3': 'Pergamino de Bola de Fuego',
  '15/4': 'Pergamino de Llama',
  '15/5': 'Pergamino de Telepuerto',
  '15/6': 'Pergamino de Hielo',
  '15/7': 'Pergamino de Tornado',
  '15/8': 'Pergamino de Espíritu Maligno',
  '15/9': 'Pergamino de Fuego Infernal',
  '15/10': 'Pergamino de Onda de Poder',
  '15/11': 'Pergamino de Columna de Agua',
  '15/12': 'Pergamino de Caída de Cometa',
  '15/13': 'Pergamino del Infierno',
  '15/14': 'Pergamino de Telepuerto Aliado',
  '15/15': 'Pergamino de Barrera de Almas',
  '15/16': 'Pergamino de Decadencia',
  '15/17': 'Pergamino de Tormenta de Hielo',
  '15/18': 'Pergamino de Nova',
  '15/28': 'Pergamino de Mejora de Magia',
  '15/29': 'Pergamino de Tormenta Gigantesca',

  // --- cut off by the 30-byte name field --------------------------------
  '0/34': 'Guantes de Cuchillas Perforadoras',
  '13/135': '1er Boleto Armadura de la Suerte',
  '13/136': '1er Boleto Pantalones de la Suerte',
  '13/138': '1er Boleto Guantes de la Suerte',
  '13/140': '2º Boleto Armadura de la Suerte',
  '13/141': '2º Boleto Pantalones de la Suerte',
  '14/162': 'Expansión de Inventario',
  '14/163': 'Expansión de Baúl',
  '15/33': 'Pergamino Aniquilador de Dragón',

  // --- typos and wrong words --------------------------------------------
  '0/26': 'Flamberge',
  '2/18': 'Cetro Ariete',
  '12/9': 'Orbe de Mayor Defensa',
  '13/0': 'Ángel Guardián',
  '13/12': 'Pendiente de Relámpago',
  '14/102': 'Orden de Gaion',

  // --- one piece of a set spelled unlike the rest of it -----------------
  '4/23': 'Arco Punzón Oscuro',
  '5/9': 'Báculo Gran Alma',
  '6/17': 'Escudo Gloria Carmesí',
  '6/19': 'Escudo Barrera Congelada',
  '8/22': 'Armadura Alma Oscura',

  // --- lower case where every other name is capitalised -----------------
  '12/26': 'Gema del Secreto',
  '12/30': 'Fardo de Joyas de Bendición',
  '12/31': 'Fardo de Joyas de Alma',
  '12/32': 'Caja de Moño Rojo',
  '12/33': 'Caja de Moño Verde',
  '12/34': 'Caja de Moño Azul',
  '13/134': 'Herradura Usada',
  '14/153': 'Polvo Estelar',

  // --- blank in the pack, so the English name was showing ---------------
  '7/53': 'Yelmo de la Reina',
  '8/53': 'Armadura de la Reina',
  '9/53': 'Pantalones de la Reina',
  '10/53': 'Guantes de la Reina',
  '11/53': 'Botas de la Reina',
};

// ---- Portuguese (`Data/Local/Por`) ------------------------------------------

/** Names left in English, missing, cut off by the 30-byte field, or wrong. */
export const PORTUGUESE_ITEM_NAMES: ItemNameFixes = {
  // Ours, for what `/bau` and the bag call them.
  '14/162': 'Expansão de Inventário',
  '14/163': 'Expansão de Baú',
  '0/0': 'Cris',
  '0/2': 'Rapieira',
  '0/6': 'Gládio',
  '0/26': 'Flamberge',
  '0/25': 'Espada do Dançarino',
  '0/14': 'Espada do relâmpago',
  '1/3': 'Machadinha',
  '2/22': 'Maça do Rei',
  '3/7': 'Bardiche',
  '3/11': 'Lança Beuroba',
  '4/7': 'Virotes',
  '4/10': 'Arcabuz',
  '4/13': 'Besta da Asa Azul',
  '4/14': 'Besta de Água Dourada',
  '4/15': 'Flechas',
  '4/23': 'Arco do Ferrão Negro',
  '5/9': 'Bastão da grande alma',
  '5/19': 'Cajado Relâmpago de Tempestade',
  '5/31': 'Bastão imperial',
  '5/32': 'Bastão de Merlin',
  '7/34': 'Elmo do corvo cinzento',
  '8/34': 'Armadura do corvo cinzento',
  '9/34': 'Calças do corvo cinzento',
  '10/34': 'Luvas do corvo cinzento',
  '11/34': 'Botas do corvo cinzento',
  '8/20': 'Armadura do falcão do trovão',
  '9/20': 'Calças do falcão do trovão',
  '10/20': 'Luvas do falcão do trovão',
  '11/20': 'Botas do falcão do trovão',
  '8/15': 'Armadura do Corvo da Tempestade',
  '8/43': 'Armadura Relâmpago de Tempestade',
  '9/43': 'Calças Relâmpago de Tempestade',
  '10/43': 'Luvas Relâmpago de Tempestade',
  '11/43': 'Botas Relâmpago de Tempestade',
  '7/53': 'Elmo da rainha',
  '8/53': 'Armadura da rainha',
  '9/53': 'Calças da rainha',
  '10/53': 'Luvas da rainha',
  '11/53': 'Botas da rainha',
  '9/60': 'Calças de Tempestade Zahard',
  '9/73': 'Calças de Alma de Fênix',
  '12/9': 'Orbe da Defesa Maior',
  '12/10': 'Orbe do Dano Maior',
  '12/14': 'Orbe da Fortitude Maior',
  '12/26': 'Gema do segredo',
  '12/30': 'Feixe de Joias da Bênção',
  '12/31': 'Feixe de Joias da Alma',
  '12/32': 'Caixa de fita vermelha',
  '12/33': 'Caixa de fita verde',
  '12/34': 'Caixa de fita azul',
  '12/48': 'Pergaminho Diseier Caótico',
  '12/136': 'Lote de Joias da Vida',
  '12/137': 'Lote de Joias da Criação',
  '12/138': 'Lote de Joias do Guardião',
  '12/139': 'Lote de Pedras Preciosas',
  '12/140': 'Lote de Joias da Harmonia',
  '12/141': 'Lote de Joias do Caos',
  '12/142': 'Lote de Pedras Refinadas Inferiores',
  '12/143': 'Lote de Pedras Refinadas Superiores',
  '13/2': 'Chifre de Unicórnio',
  '13/11': 'Ordem (Guardião/Pedra da Vida)',
  '13/12': 'Pingente do relâmpago',
  '13/39': 'Anel do Esqueleto de Elite',
  '13/40': "Anel do Jack O'Lantern",
  '13/41': 'Anel de Natal',
  '13/50': 'Pacto do Feiticeiro da Ilusão',
  '13/65': 'Espírito Guardião',
  '13/66': 'Convite para a Vila do Papai Noel',
  '13/67': 'Mascote Rodolfo',
  '13/68': 'Anel do Homem de Neve',
  '13/80': 'Mascote Panda',
  '13/106': 'Mascote Unicórnio',
  '13/122': 'Anel do Esqueleto',
  '14/10': 'Pergaminho de Portal para a Cidade',
  '14/65': 'Chama do Cavaleiro Raio da Morte',
  '14/84': 'Caixa da Flor de Cereja',
  '14/86': 'Bolinho de Arroz da Flor de Cereja',
  '14/96': 'Talismã do Caos',
  '14/21': 'Rena',
  '14/103': 'Primeiro Fragmento de Secromicon',
  '14/104': 'Segundo Fragmento de Secromicon',
  '14/105': 'Terceiro Fragmento de Secromicon',
  '14/106': 'Quarto Fragmento de Secromicon',
  '14/107': 'Quinto Fragmento de Secromicon',
  '14/108': 'Sexto Fragmento de Secromicon',
  '15/8': 'Pergaminho de Espírito Maligno',
  '15/14': 'Pergaminho de Teletransporte Aliado',
  '15/15': 'Pergaminho de Barreira da Alma',
  '15/17': 'Pergaminho de Tempestade de Gelo',
  '15/21': 'Pergaminho de Choque Relâmpago',
  '15/22': 'Pergaminho de Reflexo de Dano',
  '15/23': 'Pergaminho de Fúria',
  '15/25': 'Pergaminho de Magia Rápida',
  '15/28': 'Pergaminho de Expansão da Magia',
  '15/29': 'Pergaminho de Tempestade Gigante',
  '15/30': 'Pergaminho de Ataque em Cadeia',
  '15/33': 'Pergaminho Retalhador de Dragão',
  '15/36': 'Pergaminho de Aumento de Bloqueio',
};
