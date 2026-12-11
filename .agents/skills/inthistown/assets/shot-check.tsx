import {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {cancelRender, useCurrentFrame} from 'remotion';
import {Box2, Box3, Mesh, Object3D, Vector2, Vector3, type Camera} from 'three';

// Project individual mesh bounds; a single rotated world box greatly overestimates width.
function screenBounds(actor: Object3D, camera: Camera) {
  const bounds = new Box2();
  const point = new Vector3();
  actor.traverseVisible((part) => {
    if (!(part instanceof Mesh)) return;
    if (!part.geometry.boundingBox) part.geometry.computeBoundingBox();
    const box = part.geometry.boundingBox as Box3;
    for (const x of [box.min.x, box.max.x]) {
      for (const y of [box.min.y, box.max.y]) {
        for (const z of [box.min.z, box.max.z]) {
          point.set(x, y, z).applyMatrix4(part.matrixWorld).project(camera);
          if (point.z < -1 || point.z > 1) throw Error(actor.name + ' crosses the camera clipping plane');
          bounds.expandByPoint(new Vector2(point.x, point.y));
        }
      }
    }
  });
  return bounds;
}

/** Mark each visible actor wrapper with a unique name and userData={{shotActor:true}}.
 * Use fullBody only for wide shots. captionBand is the fraction reserved below the cast. */
export function ShotCheck({fullBody = true, captionBand = 0}: {fullBody?: boolean; captionBand?: number}) {
  const frame = useCurrentFrame();
  const scene = useThree(state => state.scene);
  useLayoutEffect(() => {
    const previous = scene.onBeforeRender;
    scene.onBeforeRender = function (...args) {
      previous.apply(this, args);
      const camera = args[2];
      try {
        scene.updateMatrixWorld(true);
        camera.updateMatrixWorld();
        const cast: {name: string; box: Box2}[] = [];
        scene.traverseVisible((actor) => {
          if (!actor.userData.shotActor) return;
          const box = screenBounds(actor, camera);
          if (box.isEmpty()) return;
          const fail = (message: string) => {throw Error('Frame ' + frame + ': ' + actor.name + ' ' + message);};
          if (fullBody && (box.min.x < -0.98 || box.max.x > 0.98 || box.max.y > 0.98 || box.min.y < -0.98)) fail('leaves the safe frame');
          if (captionBand > 0 && box.min.y < -1 + 2 * captionBand) fail('enters the caption band');
          for (const other of cast) {
            if (box.intersectsBox(other.box)) fail('overlaps ' + other.name + ' on camera');
          }
          cast.push({name: actor.name, box});
        });
      } catch (error) {
        cancelRender(error instanceof Error ? error : new Error(String(error)));
      }
    };
    return () => {scene.onBeforeRender = previous;};
  }, [scene, frame, fullBody, captionBand]);
  return null;
}

