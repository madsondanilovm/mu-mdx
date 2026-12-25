import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LETTERING, PVP_SQUARE, inPvpSquare } from './pvpSquare';

describe('the PvP square of Lorencia', () => {
  it('holds the fountain and stops short of the planters', () => {
    expect(inPvpSquare(141, 128)).toBe(true);
    expect(inPvpSquare(144.9, 131.9)).toBe(true);
    expect(inPvpSquare(145, 130)).toBe(false);
    expect(inPvpSquare(136, 132)).toBe(false);
  });

  // An SVG failed to load on some machines and the square showed a red and black checkerboard.
  it('writes MDx Arena with a picture every browser can load', () => {
    expect(LETTERING.file).toMatch(/\.webp$/);
    expect(existsSync(`public${LETTERING.file}`)).toBe(true);
  });

  // The server opens the tiles and forgives the kill: both sides must mean the same square.
  it('is the square the server plugin opens', () => {
    const plugin = readFileSync('openmu/plugins/GameLogic/PvpSquare/PvpSquarePlugIn.cs', 'utf8');
    const byte = (name: string) => Number(new RegExp(`const byte ${name} = (\\d+);`).exec(plugin)?.[1]);
    expect({ x: byte('Left'), y: byte('Top'), size: byte('Size') }).toEqual(PVP_SQUARE);
  });
});
