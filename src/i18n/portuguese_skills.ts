/**
 * The skill names and master-tree texts `Data/Local/Por` ships in English, put into Portuguese by rule.
 * A line no rule knows is shown as the pack has it. See readme.md.
 */

/** Names (lower case) as the pack spells them, its typos included. */
const SKILLS: Readonly<Record<string, string>> = {
  'twister': 'Ciclone Mágico', 'inferno': 'Inferno', 'nova': 'Nova', 'berserker': 'Fúria', 'requiem': 'Réquiem',
  'killing blow': 'Golpe Fatal', 'beast uppercut': 'Golpe da Besta', 'chain drive': 'Ataque em Cadeia', 'dark side': 'Lado Obscuro',
  'dragon roar': 'Rugido do Dragão', 'dragon slasher': 'Retalhar Dragão', 'ignore defense': 'Ignorar Defesa', 'increase health': 'Aumentar Vida',
  'increase block': 'Aumentar Bloqueio', 'charge': 'Investida', 'phoenix shot': 'Tiro da Fênix', 'durability reduction': 'Menos Desgaste',
  'pvp defence rate increase': 'Mais Defesa em PvP', 'maximum sd increase': 'Mais SD Máximo', 'automatic mana recovery increase': 'Mais Recuperação de Mana',
  'poison resistance increase': 'Mais Resistência a Veneno', 'sd recovery speed increase': 'Mais Recuperação de SD', 'automatic hp recovery increase': 'Mais Recuperação de Vida',
  'lightning resistance increase': 'Mais Resistência a Raio', 'defense increase': 'Mais Defesa', 'automatic ag recovery increase': 'Mais Recuperação de AG',
  'ice resistance increase': 'Mais Resistência a Gelo', 'defense success rate increase': 'Mais Taxa de Defesa', 'cast invincibility': 'Invencibilidade',
  'armor set bonus increase': 'Mais Bônus de Conjunto', 'set defense increase': 'Mais Bônus de Conjunto', 'vengeance': 'Vingança', 'energy increase': 'Mais Energia', 'stamina increase': 'Mais Vitalidade',
  'agility increase': 'Mais Agilidade', 'strength increase': 'Mais Força', 'iron defense': 'Defesa de Ferro', 'attack success rate increase': 'Mais Taxa de Ataque',
  'cyclone': 'Ciclone', 'slash': 'Corte', 'falling slash': 'Corte Descendente', 'lunge': 'Estocada', 'twisting slash': 'Golpe Giratório', 'rageful blow': 'Golpe Furioso',
  'maximum life increase': 'Mais Vida Máxima', 'weapon': 'Armas', 'strike of destruction': 'Golpe da Destruição', 'maximum mana increase': 'Mais Mana Máxima', 'death stab': 'Facada Mortal',
  'maximum ag increase': 'Mais AG Máximo', 'blood storm': 'Tempestade de Sangue', 'combo': 'Combo', 'attack rate': 'Taxa de Ataque', 'two-handed sword': 'Espada de Duas Mãos',
  'one-handed sword': 'Espada de Uma Mão', 'mace': 'Maça', 'spear': 'Lança', 'swell life': 'Fortitude', 'mana reduction': 'Menos Gasto de Mana',
  'monster attack sd increment': 'SD ao Matar Monstros', 'monster attack life increment': 'Vida ao Matar Monstros', 'monster attack mana increment': 'Mana ao Matar Monstros',
  'minimum attack power increase': 'Mais Ataque Mínimo', 'maximum attack power increase': 'Mais Ataque Máximo', 'increases critical damage rate': 'Mais Chance de Dano Crítico',
  'critical damage rate increase': 'Mais Chance de Dano Crítico', 'restores all mana': 'Recupera Toda a Mana', 'restores all hp': 'Recupera Toda a Vida', 'full hp recovery': 'Recupera Toda a Vida', 'restores all sd': 'Recupera Todo o SD',
  'increases excellent damage rate': 'Mais Chance de Dano Excelente', 'increases double damage rate': 'Mais Chance de Dano Duplo', 'double damage rate increase': 'Mais Chance de Dano Duplo',
  'increases triple damage rate': 'Mais Chance de Dano Triplo', 'ignore enemy defense rate increase': 'Mais Chance de Ignorar Defesa', 'flame': 'Chama', 'lightning': 'Relâmpago', 'lightening': 'Relâmpago',
  'expansion of wizardry': 'Expansão da Magia', 'blast': 'Queda de Cometa', 'cometfall': 'Queda de Cometa', 'poison': 'Veneno', 'evil spirit': 'Espírito Maligno', 'magic': 'Magia', 'decay': 'Apodrecimento',
  'hellfire': 'Fogo Infernal', 'ice': 'Gelo', 'meteor': 'Meteoro', 'ice storm': 'Tempestade de Gelo', 'fire storm': 'Tempestade de Fogo', 'aqua beam': 'Raio de Água', 'aqua blast': 'Explosão de Água', 'illusion': 'Ilusão',
  'one-handed staff': 'Cajado de Uma Mão', 'two-handed staff': 'Cajado de Duas Mãos', 'shield': 'Escudo', 'shied': 'Escudo', 'soul barrier': 'Barreira da Alma',
  'minimum wizardry increase': 'Mais Magia Mínima', 'maximum wizardry increase': 'Mais Magia Máxima', 'heal': 'Cura', 'triple shot': 'Tiro Triplo', 'multishot': 'Multidisparo', 'multi-shot': 'Multidisparo',
  'summoned monster': 'Monstro Invocado', 'penetration': 'Penetração', 'attack increase': 'Dano Maior', 'attack power increase': 'Dano Maior', 'damage increase': 'Dano Maior', 'ice arrow': 'Flecha de Gelo', 'cure': 'Purificar',
  'party healing': 'Cura do Grupo', 'party heal': 'Cura do Grupo', 'poison arrow': 'Flecha de Veneno', 'bless': 'Bênção', 'summon satyros': 'Invocar Sátiro', 'bow': 'Arco', 'crossbow': 'Besta', 'infinity arrow': 'Flecha Infinita',
  'fire tome': 'Livro do Fogo', 'wind tome': 'Livro do Vento', 'lightning tome': 'Livro do Relâmpago', 'sleep': 'Sono', 'chain lightning': 'Raio em Cadeia', 'chain lightening': 'Raio em Cadeia',
  'lightning shock': 'Choque Relâmpago', 'lightening shock': 'Choque Relâmpago', 'drain life': 'Drenar Vida', 'weakness': 'Fraqueza', 'weakeness': 'Fraqueza', 'innovation': 'Inovação', 'blind': 'Cegueira',
  'stick': 'Bastão', 'other world tome': 'Livro do Outro Mundo', 'minimum wizardry/curse increase': 'Mais Magia e Maldição Mínimas', 'maximum wizardry/curse increase': 'Mais Magia e Maldição Máximas',
  'anger explosion': 'Explosão de Raiva', 'power slash': 'Corte Poderoso', 'blood attack': 'Golpe de Sangue', 'fire slash': 'Golpe de Fogo', 'flame strike': 'Ataque de Chamas', 'gigantic storm': 'Tempestade Gigante',
  'earth prison': 'Prisão de Terra', 'freeze earth': 'Terra Congelada', 'death blow': 'Golpe da Morte', 'adds command stat': 'Mais Comando', 'fire burst': 'Explosão de Fogo', 'force wave': 'Onda de Força', 'dark horse': 'Cavalo Negro',
  'critical damage increase': 'Mais Dano Crítico', 'critical dmg increase': 'Mais Dano Crítico', 'earthshake': 'Terremoto', 'fire scream': 'Grito de Fogo', 'electric spark': 'Centelha Elétrica', 'chaotic diseier': 'Diseier Caótico',
  'dark spirit': 'Corvo Negro', 'scepter': 'Cetro', 'use scepter : pet': 'Mascote com Cetro', 'scepter strengthener : pet': 'Mascote com Cetro', 'command attack increase': 'Ataque por Comando', 'pet durability': 'Vida do Mascote', 'spirit lord': 'Senhor dos Espíritos',
  'def success rate': 'Taxa de Defesa', 'def successrate increase': 'Mais Taxa de Defesa', 'defsuccessrate increase': 'Mais Taxa de Defesa', 'increase defense success rate': 'Mais Taxa de Defesa', 'increase hp': 'Aumentar Vida', 'ignore enemys defense': 'Ignorar Defesa',
  'blood howling': 'Uivo de Sangue', 'equipped weapon': 'Arma de Punho', 'defense switch': 'Troca de Defesa', 'wing of storm': 'Asa da Tempestade', 'wing of storm defense': 'Defesa da Asa da Tempestade',
  'wing of eternal': 'Asa da Eternidade', 'eternal wings': 'Asa da Eternidade', 'eternal wings defense': 'Defesa da Asa da Eternidade', 'wing of illusion': 'Asa da Ilusão', 'wing of illusion defense': 'Defesa da Asa da Ilusão', 'wing of dimension': 'Asa da Dimensão', 'wing of dimension defense': 'Defesa da Asa da Dimensão',
  'wing of ruin': 'Asa da Ruína', 'wing of ruin defense': 'Defesa da Asa da Ruína', 'cape of emperor': 'Capa do Imperador', 'cape of the emperor': 'Capa do Imperador',
};

/** `Strengthener` and the rest, cut short by the 32-byte name field as they are. */
const RANKS: readonly (readonly [RegExp, string])[] = [
  [/^(.+?) (?:Strengthene?r?|PowUp)( \(\d\)?)?$/i, 'Reforço: '],
  [/^(.+?) Mastery( \(\d\)?)?$/i, 'Domínio: '],
  [/^(.+?) Proficienc?y?( \(\d\)?)?$/i, 'Perícia: '],
];

export function portugueseSkillName(name: string): string {
  const exact = SKILLS[name.toLowerCase()];
  if (exact) return exact;
  for (const [re, prefix] of RANKS) {
    const m = re.exec(name);
    const base = m && SKILLS[m[1].toLowerCase()];
    if (m && base) return `${prefix}${base}${(m[2] ?? '').replace(/(\d)$/, '$1)')}`;
  }
  const numbered = /^(.+?)( \(\d\))$/.exec(name);
  const base = numbered && SKILLS[numbered[1].toLowerCase()];
  return numbered && base ? base + numbered[2] : name;
}

/** `$n` is the capture; `$n!` the same capture as a skill, weapon or wing name. */
const N = '(%0\\.2f(?:%%)?)';
const RULES: readonly (readonly [string, string])[] = [
  ['Rank %d, Skill Level: (%d/\\d+)', 'Grau %d, nível da habilidade: $1'],
  ['Required Point: %d point', 'Pontos necessários: %d'],
  ["Requires (?:the )?'(.+?)' skill\\.?", "Exige a habilidade '$1!'"],
  ['Requires Rank (\\d) skill of Lv\\. 10 or higher\\.', 'Exige uma habilidade do grau $1 no nível 10'],
  ["Requires Rank (\\d) '(.+?)' skill(?: learned)?\\.?", "Exige '$2!', do grau $1"],
  ["(?:Requires )?Rank (\\d) '(.+?)' .*", "Exige '$2!', do grau $1, no nível 10"],

  [`Durability reduction speed#of the weapons and armor equipped#decreases by ${N}\\.#\\(excluding Cash items\\)`, 'Armas e armaduras equipadas#gastam $1 mais devagar.#(menos itens da loja)'],
  [`Durability reduction speed#of the equipped accessories \\(necklace & rings\\)#decreases by ${N}\\.#\\(excluding Cash items\\)`, 'Colar e anéis equipados#gastam $1 mais devagar.#(menos itens da loja)'],
  [`Durability reduction speed#of the consumable items#\\(.+?\\)#decreases by ${N}\\. ?#\\(excluding Cash items\\)`, 'Diabrete, Anjo Guardião, Dinorant e Fenrir#gastam $1 mais devagar.#(menos itens da loja)'],
  [`Protection shield activates.*?with ${N} chance when hit\\.#Duration: 5 seconds`, 'Ao ser atingido, $1 de chance de um escudo#absorver todo o dano.#Dura 5 segundos'],
  [`Defense increases by ${N} when a full armor set.*`, 'A defesa aumenta em $1 com um conjunto completo#(elmo, armadura, calças, luvas e botas).'],
  [`Returns 1 incoming damage to the dealer#with ${N} chance#when hit\\.`, 'Ao ser atingido, $1 de chance#de devolver o dano a quem atacou.'],
  [`Damage [Aa]bsorption increases by ${N}[# ]while equipping the (.+?)\\.`, 'Absorve mais $1 do dano com a $2! equipada.'],
  [`Defense increases? by ${N}[# ]while equipping the (.+?)\\.`, 'A defesa aumenta em $1 com a $2! equipada.'],
  [`Attack power increases? by ${N}[# ]while equipping the (.+?)\\.`, 'O ataque aumenta em $1 com a $2! equipada.'],
  [`Wizardry and Curse increases by ${N} while equipping the (.+?)\\.`, 'Magia e maldição aumentam em $1 com a $2! equipada.'],
  [`Equipping the eternal wings increases your wizardry by ${N}\\.`, 'A magia aumenta em $1 com a Asa da Eternidade equipada.'],
  [`The victim of Twisting Slash will be pushed 2 tiles backward with ${N} chance\\.`, 'O Golpe Giratório tem $1 de chance de empurrar o alvo 2 passos.'],
  [`(.+?) skill pushes the victim 2 tiles backward with ${N} chance\\.`, '$1! tem $2 de chance de empurrar o alvo 2 passos.'],
  [`${N} chance to push back the target\\.`, '$1 de chance de empurrar o alvo.'],
  [`${N} chance to decrease the durability of one of the target's armor parts by 10%%\\.`, '$1 de chance de gastar 10%% de uma peça da armadura do alvo.'],
  [`${N} chance of damaging your target with 10%% of your strength stat each second for 10 seconds\\.`, '$1 de chance de causar ao alvo 10%% da sua força por segundo, durante 10 segundos.'],
  [`${N} chance to make the victim of (.+?) immobile for 3 seconds\\.`, '$2! tem $1 de chance de imobilizar o alvo por 3 segundos.'],
  [`${N} chance to stun the victim of (.+?) for 2 seconds\\.`, '$2! tem $1 de chance de atordoar o alvo por 2 segundos.'],
  [`${N} chance to slow down the movement speed of the victim of (.+?) by 50%%\\. Duration: 5 seconds`, '$2! tem $1 de chance de deixar o alvo 50%% mais lento por 5 segundos.'],
  [`${N} chance to stun the target for 2 seconds while equipping (.+?)\\.`, '$1 de chance de atordoar o alvo por 2 segundos. Arma: $2!.'],
  [`${N} chance to stun the target for 2 seconds\\.`, '$1 de chance de atordoar o alvo por 2 segundos.'],
  [`(.+?) victim gets stunned for 2 seconds with ${N} chance\\.`, '$1! tem $2 de chance de atordoar o alvo por 2 segundos.'],
  [`(.+?) skill stuns the victim for 2 seconds with ${N} chance\\.`, '$1! tem $2 de chance de atordoar o alvo por 2 segundos.'],
  [`The (.+?) skill has a ${N} chance of stunning your targets? for 2 seconds\\.`, '$1! tem $2 de chance de atordoar o alvo por 2 segundos.'],
  [`The (.+?) skill has a ${N} chance of immobilz?ing your target for 3 seconds\\.`, '$1! tem $2 de chance de imobilizar o alvo por 3 segundos.'],
  [`The victim becomes immobile for 3 seconds with ${N} chance\\.`, '$1 de chance de imobilizar o alvo por 3 segundos.'],

  ["Learn 'blood storm'.*", "Aprende 'Tempestade de Sangue'.#Atinge alvos a até 3 passos. Recarga: 10 segundos#(Serve para combo; exige espada)."],
  ["Learns 'Illusion'.*", "Aprende 'Ilusão'.#Cria um reflexo que absorve o dano recebido. Recarga: 1 minuto"],
  ["Learns 'Aqua Blast'.*", "Aprende 'Explosão de Água'.#Causa dano e pode imobilizar o alvo por 3 segundos. Recarga: 5 segundos"],
  ["Learns 'Cure'.*", "Aprende 'Purificar'.#Tira os efeitos ruins do alvo. Recarga: 20 segundos"],
  ["Learns 'Party Healing'.*", "Aprende 'Cura do Grupo'.#Cura mais 3 membros do grupo perto do alvo. A cura cai 20% a cada alvo. Recarga: 10 segundos"],
  ["Learns 'Poison Arrow'.*", "Aprende 'Flecha de Veneno'.#Causa dano e envenena o alvo por 10 segundos."],
  ["Learn the 'bless' skill.*", "Aprende 'Bênção'.#Aumenta todos os atributos do alvo (1 a cada 100 da sua energia)."],
  ["Learns 'Summon Satyros'.*", "Aprende 'Invocar Sátiro'.#Chama um Sátiro para lutar por você."],
  ["Learn 'blind'.*", "Aprende 'Cegueira'.#Cega os alvos e reduz a taxa de acerto deles. Recarga: 10 segundos"],
  ["Learns 'Anger Explosion'.*", "Aprende 'Explosão de Raiva'.#Aumenta muito o ataque e a magia por 10 segundos. Recarga: 1 minuto"],
  ["Learn 'earth prison'.*", "Aprende 'Prisão de Terra'.#Causa dano e atordoa por 5 segundos. Recarga: 10 segundos#Exige cajado."],
  ["Learns 'Death Blow'.*", "Aprende 'Golpe da Morte'.#Gasta 30% da vida máxima para causar dano em dobro."],
  ["Learns 'Iron Defense'.*", "Aprende 'Defesa de Ferro'.#Aumenta defesa e vida em até 800#por 10 segundos. Recarga: 1 minuto"],
  ['One more arrow will be fired with Triple Shot skill.*', 'O Tiro Triplo dispara mais uma flecha.#(Gasta 10 pontos de uma vez.)'],

  [`Physical attack power increases by ${N} while equipping (.+?)\\.#\\(When equipping 2.*`, 'O ataque físico aumenta em $1. Arma: $2!.#(Com duas armas, 50%% para cada uma.)'],
  [`(?:Physical attack power|Attack power|Damage) increases by ${N} while equipping (.+?)\\.`, 'O ataque aumenta em $1. Arma: $2!.'],
  [`${N} PvP attack power bonus will be added while equipping (.+?)\\.`, 'O ataque em PvP aumenta em $1. Arma: $2!.'],
  [`PvP attack power increases by additional ${N} while equipping (.+?)\\.`, 'O ataque em PvP aumenta em $1. Arma: $2!.'],
  [`Attack speed increases by ${N} while equipping (?:the )?(.+?)\\.`, 'A velocidade de ataque aumenta em $1. Arma: $2!.'],
  [`Double Damage rate increases by ${N} while equipping (.+?)\\.`, 'A chance de dano duplo aumenta em $1. Arma: $2!.'],
  [`Wizardry increases by ${N} while equipping (.+?)\\.`, 'A magia aumenta em $1. Arma: $2!.'],
  [`Curse increase by ${N} while equipping the (.+?)\\.`, 'A maldição aumenta em $1. Arma: $2!.'],
  [`Defense increases by ${N} while equipping (?:a )?Shield\\.`, 'A defesa aumenta em $1 com um escudo equipado.'],
  [`Defense increases by ${N} while equipping Dark Horse\\.`, 'A defesa aumenta em $1 com o Cavalo Negro equipado.'],
  [`Dark Spirit's attack power increases by ${N} while equipping Scepter\\.`, 'O ataque do Corvo Negro aumenta em $1 com um cetro equipado.'],
  [`Gets additional 1 Defense per ${N} Command stat while equipping Scepter\\.`, 'Mais 1 de defesa a cada $1 de comando com um cetro equipado.'],
  [`Gets additional 1 (?:Physical )?attack power per ${N} Defense\\.`, 'Mais 1 de ataque a cada $1 de defesa.'],
  [`Gets additional 1 Wizardry per ${N} Defense\\.`, 'Mais 1 de magia a cada $1 de defesa.'],
  [`Gets additional 1 Wizardry and Curse per ${N} Defense\\.`, 'Mais 1 de magia e maldição a cada $1 de defesa.'],

  ['Recovers SD by max SD/%0\\.2f when killing a monster\\.', 'Matar um monstro recupera SD: máximo/%0.2f.'],
  ['Restores HP by max HP/%0\\.2f when killing a monster\\.', 'Matar um monstro recupera vida: máxima/%0.2f.'],
  ['Recovers Mana by max mana/%0\\.2f when killing a monster\\.', 'Matar um monstro recupera mana: máxima/%0.2f.'],
  [`You have a ${N} chance to fully recover your mana any time you take damage\\.`, '$1 de chance de recuperar toda a mana ao sofrer dano.'],
  [`You have a ${N} chance to fully recover your HP any time you take damage\\.`, '$1 de chance de recuperar toda a vida ao sofrer dano.'],
  [`${N} chance to fully recover SD when attacking a target\\.`, '$1 de chance de recuperar todo o SD ao atacar.'],

  [`Dark Spirit's critical damage rate increases by additional ${N}\\.`, 'A chance de dano crítico do Corvo Negro aumenta em $1.'],
  [`Dark Spirit's excellent damage rate increases by additional ${N}\\.`, 'A chance de dano excelente do Corvo Negro aumenta em $1.'],
  [`Dark Spirit's double damage rate increases by additional ${N}\\.`, 'A chance de dano duplo do Corvo Negro aumenta em $1.'],
  [`Dark Spirit's chance to inflict damage ignoring enemy's defense increases by additional ${N}\\.`, 'A chance de o Corvo Negro ignorar a defesa aumenta em $1.'],
  [`Dark Spirit's attack speed increases by additional ${N}\\.`, 'A velocidade de ataque do Corvo Negro aumenta em $1.'],
  [`Dark Spirit's attack power increases by ${N}\\.`, 'O ataque do Corvo Negro aumenta em $1.'],
  [`Pet's life reduction speed decreases by ${N}\\.`, 'A vida do mascote cai $1 mais devagar.'],
  [`Summoned monster's HP increases by ${N}\\.`, 'A vida do monstro invocado aumenta em $1.'],
  [`Summoned monster's Defense increases by ${N}\\.`, 'A defesa do monstro invocado aumenta em $1.'],
  [`Summoned monster's attack power increases by ${N}\\.`, 'O ataque do monstro invocado aumenta em $1.'],

  [`Swell Life skill increases Max Mana by additional ${N}\\.`, 'Fortitude também aumenta a mana máxima em $1.'],
  [`Swell Life additionally increases max\\. AG by ${N}\\.`, 'Fortitude também aumenta o AG máximo em $1.'],
  [`Soul Barrier skill increases max\\. Mana by additional ${N}\\.`, 'Barreira da Alma também aumenta a mana máxima em $1.'],
  [`Expansion of Wizardry increases max\\. Wizardry by ${N}\\.`, 'Expansão da Magia aumenta a magia máxima em $1.'],
  [`Expansion of Wizardry skill increases critical damage rate by ${N}\\.`, 'Expansão da Magia aumenta a chance de dano crítico em $1.'],
  [`Critical Damage Increase skill increases critical damage by ${N}\\.`, 'Mais Dano Crítico aumenta o dano crítico em $1.'],
  [`Critical Damage Increase skill increases Critical damage rate by additional ${N}\\.`, 'Mais Dano Crítico também aumenta a chance de crítico em $1.'],
  [`Critical Damage Increase skill increases Excellent damage rate by additional ${N}\\.`, 'Mais Dano Crítico também aumenta a chance de dano excelente em $1.'],
  [`(Attack|Defense) Increase skill effect increases by ${N}, and skill duration increases per skill level\\.`, 'O efeito de $1 increase! aumenta em $2 e dura mais a cada nível.'],
  [`Defense buff effect increases by ${N}\\.`, 'O bônus de defesa aumenta em $1.'],
  [`Damage buff effect increases by ${N}\\.`, 'O bônus de dano aumenta em $1.'],
  [`Stamina buff effect increases by ${N}\\.`, 'O bônus de vida aumenta em $1.'],
  [`Party Heal amount increases by ${N}\\.`, 'A Cura do Grupo aumenta em $1.'],
  [`Bless skill increases stats by ${N}\\.`, 'Bênção aumenta os atributos em mais $1.'],
  [`Increases your multishot skill damage by ${N}\\.`, 'O dano de Multidisparo aumenta em $1.'],
  [`Poison skill increases poison damage over time by ${N}\\.`, 'O dano contínuo de Veneno aumenta em $1.'],
  [`(.+?) skill increases damage over time by ${N}\\.`, 'O dano contínuo de $1! aumenta em $2.'],
  [`Drain Life skill damage and the amount of health absorbed increases by ${N}\\.`, 'O dano e a vida absorvida de Drenar Vida aumentam em $1.'],
  [`The drain life skill has a 30%% chance of absorbing your target's HP by ${N} for 5 seconds\\.`, 'Drenar Vida tem 30%% de chance de sugar $1 de vida por 5 segundos.'],
  [`The innovation skill reduces your target's defense rate by ${N}\\. The duration of skill increases per level\\.`, 'Inovação reduz a defesa do alvo em $1 e dura mais a cada nível.'],
  [`Innovation skill's defense reduction increases by ${N} and duration increases by ${N}\\.`, 'Inovação reduz mais $1 da defesa e dura mais $2.'],
  [`Fire Slash skill's defense reduction increases by ${N}\\.`, 'Golpe de Fogo reduz mais $1 da defesa.'],
  [`Berserker skill increases Curse by additional ${N}\\.`, 'Fúria também aumenta a maldição em $1.'],
  [`Berserker skill increases Attack speed and Wizardry by additional ${N}\\.`, 'Fúria também aumenta a velocidade de ataque e a magia em $1.'],
  [`Berserker skill increases Cures, Wizardry and Attack power by ${N}\\.`, 'Fúria aumenta maldição, magia e ataque em $1.'],
  [`The explosive damage of Fire Scream skill increases by ${N}\\.`, 'O dano da explosão de Grito de Fogo aumenta em $1.'],
  [`Use of iron defense skill increases your defense rate and HP by ${N}\\.`, 'Defesa de Ferro aumenta a defesa e a vida em $1.'],
  [`(?:Skill|Effect) duration increases by ${N}(?: second\\(s\\))?\\.`, 'O efeito dura mais $1 segundo(s).'],
  [`(.+?) (?:skill )?(?:damage increases|increases? damage) by ${N}\\.(?: & Skill)?`, 'O dano de $1! aumenta em $2.'],
];

/** `<label> increases by N`: the plain stats. */
const STATS: Readonly<Record<string, string>> = {
  'pvp defense rate': 'A defesa em PvP', 'max sd': 'O SD máximo', 'automatic mana regeneration': 'A recuperação de mana', 'poison resistance': 'A resistência a veneno',
  'automatic sd recovery': 'A recuperação de SD', 'automatic hp recovery': 'A recuperação de vida', 'lightning resistance': 'A resistência a raio', 'defense': 'A defesa',
  'automatic ag recovery': 'A recuperação de AG', 'ice resistance': 'A resistência a gelo', 'defense success rate': 'A taxa de defesa', 'energy': 'A energia', 'stamina': 'A vitalidade',
  'agility': 'A agilidade', 'strength': 'A força', 'attack success rate': 'A taxa de ataque', 'max hp': 'A vida máxima', 'physical attack power': 'O ataque físico', 'max mana': 'A mana máxima',
  'max ag': 'O AG máximo', 'pvp attack success rate': 'A taxa de ataque em PvP', 'min. attack power': 'O ataque mínimo', 'max. attack power': 'O ataque máximo', 'critical damage rate': 'A chance de dano crítico',
  'excellent damage rate': 'A chance de dano excelente', 'double damage rate': 'A chance de dano duplo', 'triple damage rate': 'A chance de dano triplo', "chance to inflict damage ignoring enemy's defense": 'A chance de ignorar a defesa',
  'wizardry': 'A magia', 'damage reduction': 'A redução de dano', 'min. wizardry': 'A magia mínima', 'max. wizardry': 'A magia máxima', 'healing': 'A cura', 'min. physical attack power': 'O ataque físico mínimo',
  'max. physical attack power': 'O ataque físico máximo', 'wizardry and curse': 'A magia e a maldição', 'minimum wizardry and curse': 'A magia e a maldição mínimas', 'maximum wizardry and curser': 'A magia e a maldição máximas',
  'command stat': 'O comando', 'attack power': 'O ataque',
};

const compiled = RULES.map(([source, to]) => [new RegExp(`^${source}$`), to] as const);
const STAT = new RegExp(`^(.+?) increases? by (?:additional )?${N}\\.$`);

/** One line of a master-tree tooltip. */
export function portugueseMasterLine(line: string): string {
  const text = line.trim();
  const mana = /^Mana cost decreases by (.+)\.$/.exec(text);
  if (mana) return `O gasto de mana diminui em ${mana[1]}.`;
  const stat = STAT.exec(text);
  const label = stat && STATS[stat[1].toLowerCase()];
  if (stat && label) return `${label} aumenta em ${stat[2]}.`;
  for (const [re, to] of compiled) {
    const m = re.exec(text);
    if (m) return to.replace(/\$(\d)( increase)?(!?)/g, (_, n, rest = '', named) => (named ? portugueseSkillName(m[+n] + rest) : m[+n] + rest));
  }
  return line;
}

/** A tooltip's seven strings: the sixth runs on into the seventh, cut by the field's 64 bytes. */
export function portugueseMasterInfo(info: readonly string[]): string[] {
  const out = info.map(portugueseMasterLine);
  if (/^(?:Requires )?Rank \d '/.test(info[5] ?? '')) {
    out[5] = portugueseMasterLine(info[5].trim() + ' ');
    // The seventh is the tail of the sixth unless it is a sentence of its own.
    if (!/^Requires/.test(info[6] ?? '')) out[6] = '';
  }
  return out;
}
