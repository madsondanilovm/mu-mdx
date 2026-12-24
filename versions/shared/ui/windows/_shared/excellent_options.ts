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
