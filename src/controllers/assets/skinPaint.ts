import { isSkinOrHairTexture } from '../actors/skinTexture';

/**
 * Paints a model's textures in other colours before it is parsed, so one GLB serves any number of skins and none of
 * them is downloaded. A painted model is asked for as `<folder>/mdx<n>~<file>.glb`. The shading is the texture's own:
 * its light and dark pick a colour between three, and a pattern in a fourth goes over it. See readme.md.
 */

export type SkinPattern = 'cracks' | 'stars' | 'stripes' | 'scales' | 'rainbow' | 'circuit' | 'spots' | 'flames' | 'checker' | 'waves' | 'camo' | 'mosaic';
/** Colours are 0xRRGGBB: the texture's shadows, middle and highlights, and the pattern. */
export type SkinPaint = { dark: number; mid: number; light: number; accent: number; pattern: SkinPattern };

let paintOf: (skin: number) => SkinPaint | null = () => null;

/** Content's skins, handed in at boot. */
export function registerSkinPaints(find: (skin: number) => SkinPaint | null): void {
  paintOf = find;
}

/** A skin's glow, for what the game adds over its models (0..1 a channel); null for no such skin. */
export function skinGlow(skin: number): readonly [number, number, number] | null {
  const paint = paintOf(skin);
  if (!paint) return null;
  const colour = channels(paint.pattern === 'rainbow' || paint.pattern === 'mosaic' ? 0xffffff : paint.accent === 0xffffff ? paint.light : paint.accent);
  // A dark accent (a tiger's stripes) glows in the skin's own middle colour.
  return Math.max(...colour) < 90 ? unit(channels(paint.mid)) : unit(colour);
}

const PAINTED = /(^|\/)mdx(\d+)~([^/]+)$/;

/** The file a painted path is made from and its skin; the path itself and null for any other. */
export function paintedPath(path: string): { file: string; skin: number | null } {
  const match = PAINTED.exec(path);
  return match ? { file: path.slice(0, match.index) + match[1] + match[3], skin: Number(match[2]) } : { file: path, skin: null };
}

const fract = (n: number): number => n - Math.floor(n);
const clamp01 = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);
const step = (from: number, to: number, n: number): number => {
  const t = clamp01((n - from) / (to - from));
  return t * t * (3 - 2 * t);
};
const hash = (x: number, y: number): number => fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);

/** Smooth noise in 0..1. */
function noise(x: number, y: number): number {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [step(0, 1, x - i), step(0, 1, y - j)];
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}

/** The distances to the nearest and the second nearest of the points strewn one a cell. */
function cells(x: number, y: number): [number, number] {
  let [near, next] = [9, 9];
  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) {
      const [cx, cy] = [Math.floor(x) + i, Math.floor(y) + j];
      const d = Math.hypot(cx + hash(cx, cy) - x, cy + hash(cy + 57, cx) - y);
      if (d < near) [near, next] = [d, near];
      else if (d < next) next = d;
    }
  }
  return [near, next];
}

/** How much of the accent a point of the texture takes, 0..1. */
const PATTERNS: Record<Exclude<SkinPattern, 'rainbow' | 'mosaic'>, (u: number, v: number) => number> = {
  cracks: (u, v) => {
    const [near, next] = cells(u * 7 + noise(u * 20, v * 20) * 0.5, v * 7 + noise(v * 20, u * 20) * 0.5);
    return 1 - step(0.02, 0.13, next - near);
  },
  stars: (u, v) => {
    const [near] = cells(u * 14, v * 14);
    return (1 - step(0.04, 0.14, near)) * step(0.35, 0.6, hash(Math.floor(u * 14), Math.floor(v * 14)));
  },
  stripes: (u, v) => step(0.62, 0.74, 0.5 + 0.5 * Math.sin((u * 7 + v * 1.6 + noise(u * 5, v * 9) * 1.5) * Math.PI * 2)),
  scales: (u, v) => {
    const row = Math.floor(v * 18);
    const d = Math.hypot(fract(u * 12 + (row % 2) * 0.5) - 0.5, fract(v * 18) - 0.1);
    return step(0.5, 0.6, d) * (1 - step(0.72, 0.86, d)) * 0.85;
  },
  circuit: (u, v) => {
    const [x, y] = [u * 12, v * 12];
    const across = hash(Math.floor(x), Math.floor(y)) > 0.5;
    const line = Math.abs((across ? fract(y) : fract(x)) - 0.5);
    const node = Math.hypot(fract(x) - 0.5, fract(y) - 0.5);
    return Math.max(1 - step(0.03, 0.09, line), hash(Math.floor(y), Math.floor(x)) > 0.72 ? 1 - step(0.13, 0.19, node) : 0);
  },
  spots: (u, v) => {
    const [near] = cells(u * 9, v * 9);
    return 1 - step(0.24, 0.32, near + noise(u * 30, v * 30) * 0.12);
  },
  flames: (u, v) => step(0.42, 0.72, noise(u * 9, v * 4 + noise(u * 18, v * 8) * 1.2)),
  checker: (u, v) => ((Math.floor(u * 14) + Math.floor(v * 14)) % 2 === 0 ? 1 : 0),
  waves: (u, v) => step(0.78, 0.92, 0.5 + 0.5 * Math.sin((v * 9 + Math.sin(u * 18) * 0.22) * Math.PI * 2)),
  camo: (u, v) => step(0.5, 0.54, noise(u * 7, v * 7) * 0.7 + noise(u * 15 + 9, v * 15) * 0.3),
};

const unit = (c: readonly number[]): [number, number, number] => {
  const peak = Math.max(...c, 1);
  return [c[0] / peak, c[1] / peak, c[2] / peak];
};

const channels = (colour: number): [number, number, number] => [(colour >> 16) & 255, (colour >> 8) & 255, colour & 255];

function hue(h: number): [number, number, number] {
  const at = (shift: number) => 255 * (0.18 + 0.82 * clamp01(Math.abs(fract(h + shift) * 6 - 3) - 1));
  return [at(0), at(2 / 3), at(1 / 3)];
}

/** Paints RGBA pixels in place; the alpha stays, and pure black stays black (it is "nothing" on a glowing mesh). */
export function paintPixels(data: Uint8ClampedArray, width: number, height: number, paint: SkinPaint): void {
  const [dark, mid, light, accent] = [paint.dark, paint.mid, paint.light, paint.accent].map(channels);
  const luma = (o: number) => (data[o] * 0.299 + data[o + 1] * 0.587 + data[o + 2] * 0.114) / 255;
  // The texture's own range, without its few extremes: a dim one gets its highlights too.
  const counts = new Uint32Array(256);
  let solid = 0;
  for (let o = 0; o < data.length; o += 4) {
    if (data[o + 3] < 8) continue;
    counts[Math.round(luma(o) * 255)]++;
    solid++;
  }
  const at = (part: number) => {
    let left = solid * part;
    let bin = 0;
    while (bin < 255 && (left -= counts[bin]) > 0) bin++;
    return bin / 255;
  };
  const low = at(0.03);
  const range = Math.max(0.12, at(0.97) - low);
  const { pattern } = paint;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4;
      if (data[o + 3] === 0) continue;
      const raw = luma(o);
      const l = clamp01((raw - low) / range);
      const [u, v] = [x / width, y / height];
      let mask: number;
      let over: readonly number[];
      if (pattern === 'rainbow' || pattern === 'mosaic') {
        const h = pattern === 'rainbow' ? u * 1.5 + v * 1.5 + noise(u * 4, v * 4) * 0.3 : hash(Math.floor(u * 16), Math.floor(v * 16));
        over = hue(h);
        mask = 0.72;
      } else {
        over = accent;
        mask = PATTERNS[pattern](u, v);
      }
      const [from, to, t] = l < 0.5 ? [dark, mid, l * 2] : [mid, light, l * 2 - 1];
      const lit = 0.3 + l * 0.8;
      const solidness = Math.min(1, raw / 0.05);
      for (let c = 0; c < 3; c++) {
        const base = from[c] + (to[c] - from[c]) * t;
        data[o + c] = (base + (over[c] * lit - base) * mask) * solidness;
      }
    }
  }
}

type GlbJson = { images?: { name?: string; mimeType?: string; bufferView?: number }[]; bufferViews?: { buffer: number; byteOffset?: number; byteLength: number }[]; buffers?: { byteLength: number }[] };
/** One encoded image in, one out (its new MIME type with it). */
export type ImagePainter = (bytes: Uint8Array, mimeType: string, paint: SkinPaint) => Promise<{ bytes: Uint8Array; mimeType: string }>;

const padded = (n: number) => (n + 3) & ~3;

/** The GLB with its images painted: the new ones go behind the old binary part, and their buffer views point there. */
export async function paintGlb(glb: Uint8Array, paint: SkinPaint, painter: ImagePainter = paintImage): Promise<Uint8Array> {
  const view = new DataView(glb.buffer, glb.byteOffset, glb.byteLength);
  const jsonLength = view.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(glb.subarray(20, 20 + jsonLength))) as GlbJson;
  const binStart = 20 + jsonLength + 8;
  if (!json.images?.length || !json.bufferViews || !json.buffers?.[0] || binStart > glb.length) return glb;
  const bin = glb.subarray(binStart, binStart + view.getUint32(binStart - 8, true));

  const added: { at: number; bytes: Uint8Array }[] = [];
  let end = padded(bin.length);
  await Promise.all(json.images.map(async image => {
    const from = image.bufferView === undefined ? undefined : json.bufferViews![image.bufferView];
    // The wearer's skin and hair keep their own colour.
    if (!from || isSkinOrHairTexture((image.name ?? '').split('/').at(-1)!)) return;
    const start = from.byteOffset ?? 0;
    const painted = await painter(bin.slice(start, start + from.byteLength), image.mimeType ?? 'image/png', paint);
    json.bufferViews!.push({ buffer: 0, byteOffset: end, byteLength: painted.bytes.length });
    image.bufferView = json.bufferViews!.length - 1;
    image.mimeType = painted.mimeType;
    added.push({ at: end, bytes: painted.bytes });
    end = padded(end + painted.bytes.length);
  }));
  json.buffers[0].byteLength = end;

  const text = new TextEncoder().encode(JSON.stringify(json));
  const jsonSize = padded(text.length);
  const out = new Uint8Array(28 + jsonSize + end);
  const head = new DataView(out.buffer);
  head.setUint32(0, 0x46546c67, true);
  head.setUint32(4, 2, true);
  head.setUint32(8, out.length, true);
  head.setUint32(12, jsonSize, true);
  head.setUint32(16, 0x4e4f534a, true);
  out.fill(0x20, 20, 20 + jsonSize);
  out.set(text, 20);
  head.setUint32(20 + jsonSize, end, true);
  head.setUint32(24 + jsonSize, 0x004e4942, true);
  out.set(bin, 28 + jsonSize);
  for (const { at, bytes } of added) out.set(bytes, 28 + jsonSize + at);
  return out;
}

/** Through a canvas; a browser without an off-screen one uses the page's. */
async function paintImage(bytes: Uint8Array, mimeType: string, paint: SkinPaint): Promise<{ bytes: Uint8Array; mimeType: string }> {
  const bitmap = await createImageBitmap(new Blob([bytes as BlobPart], { type: mimeType }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const { width, height } = bitmap;
  const canvas = typeof OffscreenCanvas === 'undefined' ? Object.assign(document.createElement('canvas'), { width, height }) : new OffscreenCanvas(width, height);
  const context = canvas.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  const image = context.getImageData(0, 0, width, height);
  paintPixels(image.data, width, height, paint);
  context.putImageData(image, 0, 0);
  const blob = 'convertToBlob' in canvas ? await canvas.convertToBlob({ type: 'image/png' }) : await new Promise<Blob>((done, fail) => canvas.toBlob(b => (b ? done(b) : fail(new Error('No picture came out.'))), 'image/png'));
  return { bytes: new Uint8Array(await blob.arrayBuffer()), mimeType: 'image/png' };
}

/** The model's bytes as `path` asks for them: painted when it names a skin. */
export async function paintIfAsked(bytes: Uint8Array, skin: number | null): Promise<Uint8Array> {
  const paint = skin === null ? null : paintOf(skin);
  return paint ? paintGlb(bytes, paint) : bytes;
}
