import { describe, expect, it } from 'vitest';
import { Vector3 } from '../../controllers/render/babylon/exports';
import { CHARACTER_CAMERA_FORWARD, CHARACTER_CAMERA_POSITION, characterSlotPosition, doubleClicks, lineupShotToRef } from './characterSelect';

// CInput's left button (Input.cpp:131-148): a press within GetDoubleClickTime of a single press is a
// double click, and the press after a double starts over.
describe('doubleClicks', () => {
  it('reads a second press within 500 ms as a double click', () => {
    const isDouble = doubleClicks();
    expect(isDouble(1000)).toBe(false);
    expect(isDouble(1400)).toBe(true);
  });

  it('starts over after a double click', () => {
    const isDouble = doubleClicks();
    isDouble(0);
    isDouble(200);
    expect(isDouble(300)).toBe(false);
    expect(isDouble(500)).toBe(true);
  });

  it('leaves slow presses single', () => {
    const isDouble = doubleClicks();
    isDouble(0);
    expect(isDouble(600)).toBe(false);
    expect(isDouble(1200)).toBe(false);
  });
});

describe('the line-up shot', () => {
  const FOV = Math.PI / 4;
  const shot = (close: boolean, aspect: number) => {
    const position = Vector3.Zero();
    lineupShotToRef(close, aspect, FOV, position, Vector3.Zero());
    return position;
  };

  it('is the original on Classic', () => {
    expect(shot(false, 16 / 9).equals(CHARACTER_CAMERA_POSITION)).toBe(true);
  });

  it('comes close and keeps the five inside the width', () => {
    const eye = shot(true, 16 / 9);
    const side = Vector3.Cross(Vector3.Up(), CHARACTER_CAMERA_FORWARD).normalize();
    for (let slot = 0; slot < 5; slot++) {
      const to = characterSlotPosition(slot)!.subtract(eye);
      const half = Vector3.Dot(to, CHARACTER_CAMERA_FORWARD) * Math.tan(FOV / 2) * (16 / 9);
      expect(Math.abs(Vector3.Dot(to, side))).toBeLessThan(half);
    }
    expect(Vector3.Distance(eye, characterSlotPosition(2)!)).toBeLessThan(Vector3.Distance(CHARACTER_CAMERA_POSITION, characterSlotPosition(2)!) * 0.7);
  });

  it('never goes further than the original on an upright screen', () => {
    expect(Vector3.Distance(shot(true, 0.46), characterSlotPosition(2)!)).toBeLessThan(Vector3.Distance(CHARACTER_CAMERA_POSITION, characterSlotPosition(2)!) + 2);
  });
});
