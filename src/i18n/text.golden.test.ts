import { createHash } from 'crypto';
import { describe, expect, it } from 'vitest';
import { EN_TEXT, i18n, t, type TextKey } from './index';

/**
 * Pins what `t(key)` returns for every key in every language, switching the
 * language through the engine, plus each language's selector metadata. Moving
 * text between files must leave every hash as it is.
 */

const KEYS = (Object.keys(EN_TEXT) as TextKey[]).sort();

function languageHash(code: string): string {
  i18n.setLanguage(code);
  expect(i18n.language).toBe(code);

  const layer = i18n.current;
  const pack = layer.dataPack;
  const hash = createHash('sha256');
  hash.update(
    JSON.stringify([
      layer.name, layer.code, layer.aliases ?? [], layer.label, layer.region, layer.font ?? '',
      pack ? [pack.folder, pack.suffix, pack.encoding ?? '', !!pack.repairs, !!pack.itemNames, !!pack.dialogPages] : null,
    ])
  );
  for (const key of KEYS) hash.update(`${key}\t${t(key)}\t${i18n.translated(key)}\n`);
  return hash.digest('hex').slice(0, 16);
}

describe('text golden', () => {
  it('every key reads the same line in every language', () => {
    const was = i18n.language;
    const hashes = Object.fromEntries(i18n.languages.map(l => [l.code, languageHash(l.code)]));
    i18n.setLanguage(was);

    expect(KEYS.length).toBe(2746);
    expect(hashes).toEqual({
      en: '924a91fb12eb0bb6',
      bg: 'e4d79ea0923cefbe',
      zh: '68b6ee076ffe9585',
      fr: 'a3963a05201e1329',
      de: '8e753c4bd0cf9c16',
      it: 'bf8963590c2984d4',
      ja: '79d75612e9736e74',
      ko: '510ca110ed216834',
      pl: '55851afcc9794dc2',
      pt: '6f87dc16a8667558',
      ro: '25a91014d812c46e',
      ru: '1714544002cb0117',
      es: 'a3bfdf8e408f7f97',
      th: '0f15c403b77865a6',
      vi: 'fab69f2b7af501e6',
      ar: '6237f43fc5f68977',
      bn: 'b5bfbe7a7079db39',
      ca: 'b0521f623d94c39a',
      cs: '61f2c8fc9226289e',
      el: '4568f4d6c47b6976',
      eu: 'fe9bd9f3f9ee2085',
      fa: 'fb407a738c8a75a1',
      fil: '2ff7f22b9fc54b13',
      hi: '7b16d6a369fef5b8',
      hu: '7da336ed3bec2ac7',
      id: '337646946b26a711',
      'sr-Latn': '230f8ec26aea7004',
      tr: 'bf968c36c1b8e219',
      uk: '087ef2400c205808',
      ur: 'db48429c1fb694dc',
      'zh-Hant': 'c4650331a264579f',
    });
  });
});
