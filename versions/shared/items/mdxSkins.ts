import type { ItemRecord } from '@/controllers/items';
import type { SkinPaint, SkinPattern } from '@/controllers/assets/skinPaint';

/**
 * Ours: the game masters' own gear, fifty skins for the Blade Master and fifty for the Grand Master, one for each of
 * their vaults. A skin paints the models of items the game has (`skinPaint.ts`) in its colours and pattern; the pieces
 * are items of their own, with the strength of the best of their kind. `openmu/sql/mdx_gm_skins.sql` makes the same
 * list on the server; `mdxSkins.test.ts` compares the two.
 */

const paint = (dark: number, mid: number, light: number, accent: number, pattern: SkinPattern): SkinPaint => ({ dark, mid, light, accent, pattern });

export const SKINS: readonly (readonly [name: string, paint: SkinPaint])[] = [
  ['Lava', paint(0x120402, 0x5a1206, 0xff9a3c, 0xff5a00, 'cracks')],
  ['Galáxia', paint(0x05031a, 0x2a1466, 0xa884ff, 0xffffff, 'stars')],
  ['Tigre', paint(0x3a1500, 0xe07a10, 0xffe0a0, 0x140a04, 'stripes')],
  ['Glacial', paint(0x0a2a4a, 0x5ab4e6, 0xf4fdff, 0xffffff, 'cracks')],
  ['Esmeralda', paint(0x01200f, 0x0c8a48, 0xa6ffcb, 0xffd75a, 'scales')],
  ['Arco-Íris', paint(0x202020, 0x9a9a9a, 0xffffff, 0xffffff, 'rainbow')],
  ['Cibernética', paint(0x05080c, 0x1c2a36, 0x8fb4c8, 0x00f0ff, 'circuit')],
  ['Onça', paint(0x4a2606, 0xd9962e, 0xfff0c0, 0x1c0d02, 'spots')],
  ['Chamas Azuis', paint(0x020618, 0x0b2f9a, 0x8fd0ff, 0x36e0ff, 'flames')],
  ['Xadrez Real', paint(0x0c0c10, 0x3a3a44, 0xd8d8e4, 0xf2f2f2, 'checker')],
  ['Rosa Choque', paint(0x3a0422, 0xf02a90, 0xffd2ea, 0xffffff, 'waves')],
  ['Veneno', paint(0x0a1402, 0x3f7d08, 0xd4ff5a, 0xb400ff, 'cracks')],
  ['Ouro Imperial', paint(0x3a2402, 0xd9a022, 0xfff4b8, 0xa01818, 'scales')],
  ['Camuflada', paint(0x10180c, 0x4a5a2c, 0xb8bc88, 0x2a1e10, 'camo')],
  ['Oceano', paint(0x021830, 0x0a6aa0, 0x9af0ff, 0x30ffd0, 'waves')],
  ['Sangue Real', paint(0x140002, 0x8a0410, 0xff8a80, 0xf0c050, 'stripes')],
  ['Zebra', paint(0x707070, 0xe4e4e4, 0xffffff, 0x080808, 'stripes')],
  ['Ametista', paint(0x16032a, 0x7a24c0, 0xe8c0ff, 0xff7af0, 'cracks')],
  ['Tóxica Neon', paint(0x060606, 0x1c1c1c, 0x6a6a6a, 0x9dff00, 'circuit')],
  ['Pôr do Sol', paint(0x2a0630, 0xe0502a, 0xffe08a, 0xff2a7a, 'flames')],
  ['Dálmata', paint(0x8a8a8a, 0xf0f0f0, 0xffffff, 0x101010, 'spots')],
  ['Aurora Boreal', paint(0x021a1c, 0x0f8a7a, 0xb4ffe0, 0xb060ff, 'waves')],
  ['Obsidiana', paint(0x020204, 0x14141c, 0x7a7a92, 0xff2030, 'cracks')],
  ['Jade Imperial', paint(0x04261c, 0x2a9a78, 0xd8ffe8, 0xfff0a0, 'waves')],
  ['Noite Estrelada', paint(0x01040f, 0x08205a, 0x88a8ff, 0xffe680, 'stars')],
  ['Cereja', paint(0x2a0210, 0xc01848, 0xffc0d0, 0xfff0f4, 'spots')],
  ['Platina', paint(0x24282e, 0x9aa6b4, 0xffffff, 0x4aa8ff, 'circuit')],
  ['Fênix', paint(0x3a0600, 0xf04a08, 0xffe860, 0xffd000, 'flames')],
  ['Pântano', paint(0x0c1206, 0x465228, 0xa8b070, 0x74e030, 'camo')],
  ['Safira', paint(0x020a30, 0x1444d0, 0xb0ccff, 0xe0f0ff, 'scales')],
  ['Caveira Branca', paint(0x1a1610, 0xc8bca0, 0xfffaec, 0x300808, 'cracks')],
  ['Algodão Doce', paint(0x5a3a78, 0xf0a0d8, 0xffffff, 0x90e0ff, 'waves')],
  ['Trovão', paint(0x0a0a1c, 0x34346a, 0xc8c8ff, 0xffee30, 'cracks')],
  ['Cobre Antigo', paint(0x1c0c04, 0x9a5424, 0xffc890, 0x38c0a0, 'scales')],
  ['Sombra', paint(0x000000, 0x0c0c0e, 0x44444c, 0x7a00d0, 'flames')],
  ['Fada', paint(0x2c4a1c, 0x9ad860, 0xfcffe0, 0xff90d0, 'stars')],
  ['Dragão Dourado', paint(0x300c00, 0xb86a08, 0xffe47a, 0xd01010, 'scales')],
  ['Gelo Negro', paint(0x02060a, 0x0c2434, 0x7ac8e8, 0xd0f8ff, 'cracks')],
  ['Tabuleiro Neon', paint(0x08000e, 0x2a0a4a, 0xb070ff, 0x00ffb0, 'checker')],
  ['Coral', paint(0x4a0e10, 0xff6a5a, 0xffe4d8, 0x20d8d0, 'spots')],
  ['Militar Ártico', paint(0x5a6672, 0xc4d0da, 0xffffff, 0x44566a, 'camo')],
  ['Vinho Nobre', paint(0x18020a, 0x5c0c2a, 0xe08aa0, 0xe0b850, 'waves')],
  ['Nebulosa', paint(0x12021c, 0x8a1a78, 0xffb0e8, 0x60f0ff, 'stars')],
  ['Magma Azul', paint(0x010208, 0x061436, 0x5a90ff, 0x00b4ff, 'cracks')],
  ['Citrina', paint(0x3a2c00, 0xe8c800, 0xfffbc0, 0xff7a00, 'stripes')],
  ['Mosaico', paint(0x181818, 0x8a8a8a, 0xffffff, 0xffffff, 'mosaic')],
  ['Demônio', paint(0x0a0000, 0x3c0404, 0xd04030, 0xffb000, 'stripes')],
  ['Divina', paint(0x7a6a40, 0xf0e4c0, 0xffffff, 0xffc830, 'waves')],
  ['Matrix', paint(0x000400, 0x04180a, 0x2a7a3c, 0x30ff60, 'circuit')],
  ['Suprema', paint(0x100018, 0x6a0ac0, 0xffd76a, 0xff2020, 'rainbow')],
];

export const SKIN_COUNT = SKINS.length;
/** First numbers: the Blade Master's (or the first weapon's) fifty, then the Grand Master's (or the second weapon's). */
export const FIRST_SKIN = 110;
export const FIRST_SKIN_WING = 300;

/** What a line of fifty is: its group, the item it is as strong as, its word in the name, and the items whose models it takes turns with. */
type Line = { group: number; like: number; word: string; looks: readonly number[]; wizard: boolean; second?: boolean };
const KNIGHT_SETS = [29, 46, 45, 34, 21, 17, 16, 1, 9];
const WIZARD_SETS = [30, 35, 52, 22, 18, 7, 3];
const PARTS = [[7, 'Elmo'], [8, 'Armadura'], [9, 'Calça'], [10, 'Luvas'], [11, 'Botas']] as const;

export const LINES: readonly Line[] = [
  ...PARTS.map(([group, word]) => ({ group, like: 29, word, looks: KNIGHT_SETS, wizard: false })),
  ...PARTS.map(([group, word]) => ({ group, like: 30, word, looks: WIZARD_SETS, wizard: true })),
  { group: 6, like: 17, word: 'Escudo', looks: [17, 13, 12, 11, 8, 7, 5], wizard: false },
  { group: 6, like: 20, word: 'Escudo', looks: [20, 15, 14], wizard: true },
  { group: 0, like: 22, word: 'Espada', looks: [22, 26, 27, 20, 16], wizard: false },
  { group: 0, like: 24, word: 'Montante', looks: [24, 17, 15, 12], wizard: false, second: true },
  { group: 5, like: 12, word: 'Cajado', looks: [12, 31, 13, 11, 9, 33], wizard: true },
  { group: 5, like: 8, word: 'Grande Cajado', looks: [8, 7, 4, 3], wizard: true, second: true },
  { group: 12, like: 36, word: 'Asas', looks: [36, 5, 2], wizard: false },
  { group: 12, like: 37, word: 'Asas', looks: [37, 4, 1], wizard: true },
];

/** Weapons have a group for each class, so their second fifty is the second weapon. */
export const numberOf = (line: Line, skin: number): number =>
  (line.group === 12 ? FIRST_SKIN_WING : FIRST_SKIN) + ((line.group === 0 || line.group === 5 ? line.second : line.wizard) ? SKIN_COUNT : 0) + skin;

export const nameOf = (line: Line, skin: number): string => `${line.word} ${SKINS[skin][0]}${line.wizard ? ' do Mago' : ''} MDx`;

/** The pieces, made from the items they are like; `null` where this table has not got one of them. */
export function skinItems(find: (group: number, index: number) => ItemRecord | null): ItemRecord[] {
  return LINES.flatMap(line => SKINS.map((_, skin) => {
    const like = find(line.group, line.like);
    const Look = line.looks[skin % line.looks.length];
    const look = find(line.group, Look);
    if (!like || !look) return null;
    return {
      ...like, Index: numberOf(line, skin), ItemName: nameOf(line, skin), X: look.X, Y: look.Y, Drop: 0,
      ReqLvl: 400, Like: line.like, Look, Skin: skin, szModelFolder: look.szModelFolder, szModelName: `mdx${skin}~${look.szModelName}`,
    } satisfies ItemRecord;
  })).filter(item => item !== null);
}
