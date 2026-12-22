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

    expect(KEYS.length).toBe(2733);
    expect(hashes).toEqual({
      en: 'cd7e908bf27dc964',
      bg: '5d174637871c5679',
      zh: '5b78e7e9125e2f04',
      fr: '013de4128851e8dd',
      de: '1dbebc7146bc9ace',
      it: 'dd3f1df32731ec67',
      ja: 'db6d7e8f86c98d7b',
      ko: '0abfd8e71147d00a',
      pl: '410fd2d297d33096',
      pt: '328b1d0a105e0605',
      ro: '86332e38150fbbec',
      ru: 'ac39627a8626d308',
      es: '9910d7a8c86babfb',
      th: '8f23fb3b77b66ccc',
      vi: 'a80ea25efe8026ef',
      ar: 'e55f1f5be14b4ec7',
      bn: '948507baa2b911c5',
      ca: '28e9d358ed1ac606',
      cs: '9477bd57718945b0',
      el: '718c1461d2bc18e2',
      eu: '0e927c4cbbb3bb7a',
      fa: 'e3c30a2e71516e0a',
      fil: '3d2cfb03cfd99e58',
      hi: 'be492f76a86a2256',
      hu: '35e187f30a382f1d',
      id: '827e09c07a680ea1',
      'sr-Latn': 'a5e9dcae5fdf92f7',
      tr: 'eee82ce354b4972d',
      uk: 'bcd3893dc98585a7',
      ur: '2b23080f570555fd',
      'zh-Hant': 'e50fccf638e43801',
    });
  });
});
