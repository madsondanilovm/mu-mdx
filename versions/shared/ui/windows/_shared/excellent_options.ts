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

const PENDANTS = [12, 13, 25, 26, 27, 28];
/** Pendants of Lightning, Ice and Water. */
const WIZARDRY_PENDANTS = [12, 25, 27];
const ATTACK_HELP: Partial<Record<number, TextKey>> = { 6: 'mdShop.o.excellentDamage' };
const DEFENSE_HELP: Partial<Record<number, TextKey>> = { 4: 'mdShop.o.damageDecrease', 3: 'mdShop.o.reflect', 2: 'mdShop.o.defenseRate' };
const WING_HELP: Partial<Record<number, TextKey>> = { 1: 'mdShop.o.ignoreDefense', 2: 'mdShop.o.reflect' };

/** The options a piece of gear can take, with a word on those whose line does not say it all. */
export function gearOptions(item: { group: number; num: number }, thirdWing: boolean): [...OptionLine, help: string][] {
  const attack = item.group <= 5 || (item.group === 13 && PENDANTS.includes(item.num));
  const wizard = item.group === 5 || WIZARDRY_PENDANTS.includes(item.num);
  const [lines, help] = thirdWing ? [wingOptions(), WING_HELP] : attack ? [attackOptions(wizard), ATTACK_HELP] : [defenseOptions(), DEFENSE_HELP];
  return lines.map(([number, text]) => [number, text, help[number] ? t(help[number]) : '']);
}
