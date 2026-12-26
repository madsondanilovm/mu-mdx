import { t, type TextKey } from '@/i18n';

/** OpenMU's number of an excellent option (option n is excellent bit n - 1) and its line in the item tooltip, best known first. */
export type OptionLine = [number: number, text: string];

export function attackOptions(wizard: boolean): OptionLine[] {
  const kind = t(wizard ? 'item.kind.wizardry' : 'item.kind.damage');
  return [[6, t('item.exc.excellentDamage')], [5, t('item.exc.perLevel', { kind })], [4, t('item.exc.percent', { kind })], [3, t('item.exc.speed')], [2, t('item.exc.life')], [1, t('item.exc.mana')]];
}

export const defenseOptions = (): OptionLine[] =>
  [[6, t('item.exc.maxLife')], [5, t('item.exc.maxMana')], [4, t('item.exc.damageDecrease')], [3, t('item.exc.reflect')], [2, t('item.exc.defenseRate')], [1, t('item.exc.zen')]];

/** Third wings: 5% each. */
export const wingOptions = (): OptionLine[] =>
  (['ignoreDefense', 'returnDamage', 'fullLife', 'fullMana'] as const).map((name, i) => [i + 1, t(`item.wing.${name}` as TextKey, { value: 5 })]);

/** Second wings and the first capes; the Cape of Lord has one of its own. */
const secondWingOptions = (group: number, level: number): OptionLine[] => {
  const grows = 50 + level * 5;
  const lines: OptionLine[] = [[3, t('item.wing.ignoreDefense', { value: 3 })], [1, t('item.wing.maxHp', { value: grows })], [2, t('item.wing.maxMana', { value: grows })]];
  return group === 13 ? [...lines, [4, t('item.setOpt.command', { value: 10 + level * 5 })]] : lines;
};

const PENDANTS = [12, 13, 25, 26, 27, 28];
/** Pendants of Lightning, Ice and Water. */
const WIZARDRY_PENDANTS = [12, 25, 27];
const ATTACK_HELP: Partial<Record<number, TextKey>> = { 6: 'mdShop.o.excellentDamage' };
const DEFENSE_HELP: Partial<Record<number, TextKey>> = { 4: 'mdShop.o.damageDecrease', 3: 'mdShop.o.reflect', 2: 'mdShop.o.defenseRate' };
const SECOND_WING_HELP: Partial<Record<number, TextKey>> = { 3: 'mdShop.o.ignoreDefense' };
const WING_HELP: Partial<Record<number, TextKey>> = { 1: 'mdShop.o.ignoreDefense', 2: 'mdShop.o.reflect' };

/** The options a piece of gear can take, with a word on those whose line does not say it all. */
export function gearOptions(item: { group: number; num: number }, wing: 'second' | 'third' | null, level = 0): [...OptionLine, help: string][] {
  const attack = item.group <= 5 || (item.group === 13 && PENDANTS.includes(item.num));
  const wizard = item.group === 5 || WIZARDRY_PENDANTS.includes(item.num);
  const [lines, help] = wing === 'third' ? [wingOptions(), WING_HELP] : wing === 'second' ? [secondWingOptions(item.group, level), SECOND_WING_HELP] : attack ? [attackOptions(wizard), ATTACK_HELP] : [defenseOptions(), DEFENSE_HELP];
  return lines.map(([number, text]) => [number, text, help[number] ? t(help[number]) : '']);
}
