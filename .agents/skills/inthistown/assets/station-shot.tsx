import {useLoader, useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {useLayoutEffect, useMemo} from 'react';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ACESFilmicToneMapping, Mesh} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import type {ReactNode} from 'react';
import {Platform} from './platform';
import {ShotCheck} from './shot-check';

export function StationActor({role, x, yaw = 0}: {role: 'courier' | 'mechanic'; x: number; yaw?: number}) {
  const {scene} = useLoader(GLTFLoader, staticFile('inthistown/cast/' + role + '.glb'));
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rig = useMemo(() => {
    const model = scene.clone(true);
    model.traverse((part) => {
      if (part instanceof Mesh) part.castShadow = part.receiveShadow = true;
    });
    return model;
  }, [scene]);
  const t = frame / fps;
  useLayoutEffect(() => {
    const shoulder = rig.getObjectByName('RightShoulder')!;
    const neck = rig.getObjectByName('NeckPivot')!;
    const phase = t * 2.8 + (role === 'mechanic' ? 1.4 : 0);
    shoulder.rotation.x = role === 'courier' ? -0.35 - 0.24 * Math.sin(phase) : -0.08;
    neck.rotation.y = 0.13 * Math.sin(phase);
    neck.rotation.x = 0.045 * Math.cos(phase);
  }, [rig, role, t]);
  return <group name={role} userData={{shotActor: true}} position={[x, 0, 0]} rotation={[0, yaw, 0]}>
    <primitive object={rig} />
  </group>;
}

function CameraMove() {
  const {camera} = useThree();
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  useLayoutEffect(() => {
    const progress = frame / Math.max(1, durationInFrames - 1);
    camera.position.set(-0.32 + 0.64 * progress, 3.35, 17 - 0.55 * progress);
    camera.lookAt(0, 2.65, 0);
    camera.updateMatrixWorld();
  }, [camera, frame, durationInFrames]);
  return null;
}

export function StationShot({children}: {children?: ReactNode}) {
  const {width, height} = useVideoConfig();
  return <ThreeCanvas width={width} height={height} shadows="soft"
    camera={{position: [0, 3.35, 17], fov: 49, near: 0.1, far: 100}}
    gl={{antialias: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1}}>
    <CameraMove />
    <Platform />
    {children ?? <>
    <StationActor role="courier" x={-2.1} yaw={0.18} />
    <StationActor role="mechanic" x={2.1} yaw={-0.18} />
    </>}
    <ShotCheck captionBand={0.14} />
  </ThreeCanvas>;
}

