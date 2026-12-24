/**
 * First person shows the hero's own hands and what they hold: the gloves and weapon models, playing the
 * clips the body plays, carried in front of the camera. The whole rig is put there (everything else on it
 * is hidden, `heroBody.ts`), so a mount, a slope, a slide or the head bob can never move them out of view.
 */
import { Matrix, Quaternion, Vector3, type ArcRotateCamera, type TransformNode } from '../render/babylon/exports';
import { HANDS_ANCHOR_EASE, HANDS_EYE, HANDS_SCALE } from './recipes';

/** What of a player's model this reads (`actors/playerObject.ts`). */
export type HandsRig = {
  node: TransformNode;
  Gloves?: { node: TransformNode };
  Weapon1?: { node: TransformNode };
  Weapon2?: { node: TransformNode };
  gltf: { skeleton?: { bones: { getTransformNode(): TransformNode | null }[] } | null } | null;
};

/** `Bip01 L Hand` / `R Hand` carry the weapons: bones 42 and 33, one on for the loader's root (playerObject.ts). */
const HAND_BONES = [34, 43];

const anchor = new Vector3();
const inverse = new Matrix();
const point = new Vector3();
const hands = new Vector3();
const back = new Vector3();
const pitchQ = new Quaternion();
const yawQ = new Quaternion();
let posed: TransformNode | null = null;
let seeded = false;

/** The models that stay in view. */
export function shownParts(rig: HandsRig): TransformNode[] {
  return [rig.Gloves, rig.Weapon1, rig.Weapon2].flatMap(part => (part ? [part.node] : []));
}

/**
 * Where the hands stand on the body, in the body's own space: eased slowly, so that they keep their swing
 * and only the pose's own height (standing, riding, floating) is taken out.
 */
function trackHands(rig: HandsRig, dt: number): void {
  const bones = rig.gltf?.skeleton?.bones;
  let found = 0;
  hands.setAll(0);
  rig.node.getWorldMatrix().invertToRef(inverse);
  for (const index of HAND_BONES) {
    const bone = bones?.[index]?.getTransformNode();
    if (!bone) continue;
    Vector3.TransformCoordinatesToRef(bone.getAbsolutePosition(), inverse, point);
    hands.addInPlace(point);
    found++;
  }
  if (found === 0) return;
  hands.scaleInPlace(1 / found);
  if (!seeded) anchor.copyFrom(hands);
  else Vector3.LerpToRef(anchor, hands, 1 - Math.exp(-HANDS_ANCHOR_EASE * dt), anchor);
  seeded = true;
}

/** After the render system has placed the hero: puts the rig where its hands are before the eye. */
export function poseHeroHands(rig: HandsRig, camera: ArcRotateCamera, dt: number): void {
  const node = rig.node;
  if (posed !== node) {
    dropHeroHands();
    posed = node;
  }
  trackHands(rig, dt);
  // The model's forward is its own -Z; the camera looks down `beta` from the pole.
  Quaternion.FromEulerAnglesToRef(0, -camera.alpha - Math.PI / 2 + Math.PI, 0, yawQ);
  Quaternion.FromEulerAnglesToRef(Math.PI / 2 - camera.beta, 0, 0, pitchQ);
  node.rotationQuaternion ??= new Quaternion();
  yawQ.multiplyToRef(pitchQ, node.rotationQuaternion);
  const scale = HANDS_SCALE;
  node.scaling.setAll(scale);
  back.set(anchor.x + HANDS_EYE.x, anchor.y + HANDS_EYE.y, anchor.z + HANDS_EYE.z).scaleInPlace(scale);
  back.rotateByQuaternionToRef(node.rotationQuaternion, back);
  camera.getViewMatrix(true);
  node.position.copyFrom(camera.globalPosition).subtractInPlace(back);
}

/** Back to a body that stands where it is. */
export function dropHeroHands(): void {
  // The render system writes position and scale again each frame, the turn only when it changes.
  if (posed && !posed.isDisposed()) posed.rotationQuaternion = null;
  posed = null;
  seeded = false;
}
