import React from 'react';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';

/**
 * Location template. Copy to src/locations/<LocationName>.tsx, rename the
 * component and props interface, add the export to src/locations/index.ts.
 *
 * Rules:
 * - ground plane at y = 0 so characters placed at y: 0.05 stand on it
 * - every described surface gets <NoiseMaterial kind={...} repeat={[...]} />
 * - open-sky sets get exactly one <RobloxSkybox />, enclosed sets get none
 * - leave a clear camera corridor to the subject for each planned shot
 */
export interface LocationTemplateProps {
  /** Flashing red/blue police lighting, matching the RobloxTown alert treatment */
  alertLights?: boolean;
}

export const LocationTemplate: React.FC<LocationTemplateProps> = ({alertLights = false}) => {
  const frame = useCurrentFrame();
  const flash = alertLights && Math.floor(frame / 4) % 2 === 0;

  return (
    <group>
      {/* -- lighting ------------------------------------------------- */}
      <ambientLight intensity={alertLights ? 0.46 : 0.58} />
      <hemisphereLight args={['#cfe4ff', '#3a3226', 0.45]} />
      <directionalLight
        position={[8, 16, 10]}
        intensity={alertLights ? 0.85 : 1.25}
        color="#fff6e8"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {alertLights && (
        <>
          <pointLight position={[-5, 6, -3]} color="#ff2222" intensity={flash ? 34 : 3} distance={26} />
          <pointLight position={[5, 6, -3]} color="#2266ff" intensity={!flash ? 34 : 3} distance={26} />
        </>
      )}

      {/* -- floor ---------------------------------------------------- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 20]} />
        <NoiseMaterial kind="concrete" color="#9a9488" repeat={[7, 5]} bumpScale={0.12} roughness={0.88} />
      </mesh>

      {/* -- back wall ------------------------------------------------ */}
      <mesh position={[0, 4, -8]} receiveShadow>
        <boxGeometry args={[26, 8, 0.4]} />
        <NoiseMaterial kind="brick" color="#a1644a" repeat={[6, 3]} bumpScale={0.10} roughness={0.9} />
      </mesh>

      {/* -- side walls ----------------------------------------------- */}
      <mesh position={[-12.8, 4, 0]} receiveShadow>
        <boxGeometry args={[0.4, 8, 20]} />
        <NoiseMaterial kind="brick" color="#955c43" repeat={[5, 3]} bumpScale={0.10} roughness={0.9} />
      </mesh>
      <mesh position={[12.8, 4, 0]} receiveShadow>
        <boxGeometry args={[0.4, 8, 20]} />
        <NoiseMaterial kind="brick" color="#955c43" repeat={[5, 3]} bumpScale={0.10} roughness={0.9} />
      </mesh>

      {/* -- hero prop ------------------------------------------------ */}
      {/* One physical object that carries the story beat. Never a floating
          card or a text sprite over a head. */}
      <mesh position={[0, 1.1, -5]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 2.2, 1.4]} />
        <NoiseMaterial kind="wood" color="#7a5232" repeat={[2, 2]} bumpScale={0.09} roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.4, -5]} castShadow>
        <boxGeometry args={[2.8, 0.25, 1.8]} />
        <NoiseMaterial kind="metal" color="#c9b26a" repeat={[2, 1]} metalness={0.65} roughness={0.3} bumpScale={0.04} />
      </mesh>
      <pointLight position={[0, 2.6, -4.2]} color="#ffd27a" intensity={12} distance={10} />

      {/* -- set dressing --------------------------------------------- */}
      <mesh position={[-4.2, 0.9, -2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.5, 0.55, 1.8, 12]} />
        <NoiseMaterial kind="metal" color="#495057" repeat={[2, 2]} metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
};
