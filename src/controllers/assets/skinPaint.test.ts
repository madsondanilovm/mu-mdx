import { describe, expect, it } from 'vitest';
import { paintedPath, paintGlb, paintPixels, type SkinPaint, type SkinPattern } from './skinPaint';

const PAINT: SkinPaint = { dark: 0x200000, mid: 0x800000, light: 0xff8080, accent: 0x00ff00, pattern: 'checker' };

function glb(json: object, bin: Uint8Array): Uint8Array {
  const text = new TextEncoder().encode(JSON.stringify(json).padEnd(Math.ceil(JSON.stringify(json).length / 4) * 4));
  const out = new Uint8Array(28 + text.length + bin.length);
  const view = new DataView(out.buffer);
  [0x46546c67, 2, out.length, text.length, 0x4e4f534a].forEach((n, i) => view.setUint32(i * 4, n, true));
  out.set(text, 20);
  view.setUint32(20 + text.length, bin.length, true);
  view.setUint32(24 + text.length, 0x004e4942, true);
  out.set(bin, 28 + text.length);
  return out;
}

describe('painted models', () => {
  it('are asked for by a name that says the skin and the file', () => {
    expect(paintedPath('./game-assets/Player/mdx7~HelmMale02.glb')).toEqual({ file: './game-assets/Player/HelmMale02.glb', skin: 7 });
    expect(paintedPath('Player/MdxInfernal_Helm.glb')).toEqual({ file: 'Player/MdxInfernal_Helm.glb', skin: null });
  });

  it('keep the shading, the alpha and pure black', () => {
    const grey = (l: number, a = 255) => [l, l, l, a];
    const data = new Uint8ClampedArray([...grey(0), ...grey(60), ...grey(130), ...grey(230), ...grey(230, 0), ...grey(130, 90)]);
    // One row of six in the pattern's first square: all accent, brighter where the texture is.
    paintPixels(data, 60, 1, { ...PAINT, pattern: 'checker' });
    expect([...data.slice(0, 4)]).toEqual([0, 0, 0, 255]);
    expect(data[5]).toBeLessThan(data[9]);
    expect(data[9]).toBeLessThan(data[13]);
    expect([data[19], data[23]]).toEqual([0, 90]);
  });

  it('take every pattern there is', () => {
    const patterns: SkinPattern[] = ['cracks', 'stars', 'stripes', 'scales', 'rainbow', 'circuit', 'spots', 'flames', 'checker', 'waves', 'camo', 'mosaic'];
    for (const pattern of patterns) {
      const data = new Uint8ClampedArray(64 * 64 * 4).map((_, i) => (i % 4 === 3 ? 255 : 60 + ((i >> 2) % 140)));
      paintPixels(data, 64, 64, { ...PAINT, pattern });
      const colours = new Set<number>();
      for (let o = 0; o < data.length; o += 4) colours.add((data[o] << 16) | (data[o + 1] << 8) | data[o + 2]);
      expect(colours.size, pattern).toBeGreaterThan(50);
    }
  });

  it('get their images changed and nothing else, the wearer\'s skin left alone', async () => {
    const json = {
      buffers: [{ byteLength: 12 }],
      bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 4 }, { buffer: 0, byteOffset: 4, byteLength: 3 }, { buffer: 0, byteOffset: 8, byteLength: 2 }],
      images: [{ name: 'Player/head_03', mimeType: 'image/webp', bufferView: 1 }, { name: 'Player/skin_barbarian_01', mimeType: 'image/webp', bufferView: 2 }],
    };
    const out = await paintGlb(glb(json, new Uint8Array([1, 2, 3, 4, 5, 6, 7, 0, 8, 9, 0, 0])), PAINT, async bytes => ({ bytes: new Uint8Array([...bytes, 99, 98]), mimeType: 'image/png' }));
    const view = new DataView(out.buffer);
    expect(view.getUint32(8, true)).toBe(out.length);
    const size = view.getUint32(12, true);
    const read = JSON.parse(new TextDecoder().decode(out.subarray(20, 20 + size))) as typeof json;
    const bin = out.subarray(28 + size);
    expect(read.buffers[0].byteLength).toBe(bin.length);
    const of = (image: number) => {
      const from = read.bufferViews[read.images[image].bufferView];
      return [...bin.subarray(from.byteOffset, from.byteOffset + from.byteLength)];
    };
    expect([of(0), of(1)]).toEqual([[5, 6, 7, 99, 98], [8, 9]]);
    expect(read.images.map(i => i.mimeType)).toEqual(['image/png', 'image/webp']);
    expect([...bin.subarray(0, 4)]).toEqual([1, 2, 3, 4]);
  });
});
