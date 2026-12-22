import { observer } from 'mobx-react-lite';
import { useEffect, useRef } from 'react';
import { Matrix, Vector3, Viewport } from '@/controllers/render/babylon/exports';
import { CharSelect } from '@/modules/character_select';
import { Ecs } from '@/ecs/current';
import { classFromAppearance } from '@/controllers/actors/deserializeAppearance';
import { getClassName } from '@/modules/hero/characterStats';
import { t } from '@/i18n';

/** Over the wings of the tallest, in tiles. */
const HEAD_HEIGHT = 2.3;
/** `CTLCODE_20OPERATOR`: the character is a Game Master. */
const GAME_MASTER = 0x20;

/** `closeLineup`: a plate over every character, the focused one lit. Placed each frame straight on the DOM. */
export const LineupPlates = observer(() => {
  const plates = useRef(new Map<string, HTMLDivElement>());
  const world = Ecs.world;

  useEffect(() => {
    if (!world) return;
    const scene = world.scene;
    const engine = scene.getEngine();
    const named = world.with('objectNameInWorld', 'modelObject');
    const viewProjection = Matrix.Identity();
    const anchor = Vector3.Zero();
    const screen = Vector3.Zero();
    const viewport = new Viewport(0, 0, 0, 0);

    const observer = scene.onAfterRenderObservable.add(() => {
      const camera = scene.activeCamera;
      if (!camera) return;
      camera.getViewMatrix().multiplyToRef(camera.getProjectionMatrix(), viewProjection);
      const renderW = engine.getRenderWidth();
      const renderH = engine.getRenderHeight();
      camera.viewport.toGlobalToRef(renderW, renderH, viewport);
      const canvas = engine.getRenderingCanvas();
      const toCssX = (canvas?.clientWidth || renderW) / renderW;
      const toCssY = (canvas?.clientHeight || renderH) / renderH;

      for (const entity of named.entities) {
        const plate = plates.current.get(entity.objectNameInWorld);
        if (!plate) continue;
        anchor.copyFrom(entity.modelObject.node.getAbsolutePosition());
        anchor.y += HEAD_HEIGHT;
        Vector3.ProjectToRef(anchor, Matrix.IdentityReadOnly, viewProjection, viewport, screen);
        plate.style.transform = `translate(${screen.x * toCssX}px, ${screen.y * toCssY}px) translate(-50%, -100%)`;
        plate.style.visibility = 'visible';
      }
    });
    return () => {
      scene.onAfterRenderObservable.remove(observer);
    };
  }, [world]);

  return CharSelect.charactersList.map(character => (
    <div
      key={character.Name}
      ref={el => {
        if (el) plates.current.set(character.Name, el);
        else plates.current.delete(character.Name);
      }}
      className={character.Name === CharSelect.focusedChar ? 'lineup-plate is-focused' : 'lineup-plate'}
    >
      <div className="lineup-plate-name">{character.Name}</div>
      {(character.Status & GAME_MASTER) !== 0 && <div>({t('characters.gameMaster')})</div>}
      <div className="lineup-plate-class">
        {getClassName(classFromAppearance(character.Appearance))} {character.Level}
      </div>
    </div>
  ));
});
