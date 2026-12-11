import React, {useEffect, useMemo} from 'react';
import type {} from '@react-three/fiber';
import {CanvasTexture, RepeatWrapping, SRGBColorSpace} from 'three';

type V3 = [number, number, number];
const teal = '#174a50';
const brass = '#c2975c';
const cream = '#fff0c6';

function slab(size: V3, at: V3, color: string, metalness = 0) {
  return <mesh position={at} castShadow receiveShadow>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} roughness={metalness ? 0.43 : 0.78} metalness={metalness} />
  </mesh>;
}

function paint(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Station textures require a 2D canvas.');
  draw(ctx);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function makeTerrazzo() {
  const texture = paint(512, 512, (ctx) => {
    let seed = 314159;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    ctx.fillStyle = '#aaa494';
    ctx.fillRect(0, 0, 512, 512);
    const chips = ['#888d86', '#bcb5a7', '#d9c6aa', '#958c79', '#ded7c6'];
    for (let i = 0; i < 4800; i++) {
      const x = random() * 512, y = random() * 512, radius = 0.4 + random() * 1.6;
      ctx.fillStyle = chips[i % chips.length];
      ctx.beginPath();
      ctx.moveTo(x - radius, y);
      ctx.lineTo(x + radius, y + radius * 0.5);
      ctx.lineTo(x, y + radius * 1.5);
      ctx.fill();
    }
    ctx.strokeStyle = '#847f72';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(0, 0, 512, 512);
  });
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(16, 12);
  return texture;
}

function StationSign() {
  const face = useMemo(() => paint(1536, 256, (ctx) => {
    ctx.fillStyle = '#133b41';
    ctx.fillRect(0, 0, 1536, 256);
    ctx.strokeStyle = '#e2bc80';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 1508, 228);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe8bb';
    ctx.font = 'bold 104px Georgia, serif';
    ctx.fillText('LANTERN  STATION', 768, 150);
    ctx.font = 'bold 32px Arial, sans-serif';
    ctx.fillText('P L A T F O R M     •     0 2', 768, 210);
  }), []);
  useEffect(() => () => face.dispose(), [face]);
  return <group position={[0, 6.4, -4.8]}>
    {slab([6.6, 1.17, 0.18], [0, 0, 0], brass, 0.5)}
    <mesh position={[0, 0, 0.1]}>
      <planeGeometry args={[6.48, 1.08]} />
      <meshStandardMaterial map={face} emissive="#fff3d4" emissiveMap={face} emissiveIntensity={0.25} />
    </mesh>
    {[-2.65, 2.65].map(x => <mesh key={x} position={[x, 0.99, 0]} castShadow>
      <cylinderGeometry args={[0.039, 0.039, 0.85, 12]} />
      <meshStandardMaterial color={brass} metalness={0.55} roughness={0.4} />
    </mesh>)}
  </group>;
}

function GlobeLamp({x}: {x: number}) {
  return <group position={[x, 4.7, -7.05]}>
    {slab([0.42, 0.6, 0.12], [0, -0.17, 0], brass, 0.5)}
    {slab([0.12, 0.1, 0.54], [0, -0.28, 0.25], brass, 0.55)}
    <mesh position={[0, 0, 0.43]}>
      <sphereGeometry args={[0.28, 24, 16]} />
      <meshStandardMaterial color={cream} emissive="#ffbe64" emissiveIntensity={1.4} />
    </mesh>
  </group>;
}

function WindowBay({x}: {x: number}) {
  return <group position={[x, 3.45, -7.18]}>
    {slab([3.15, 3.65, 0.22], [0, 0, 0], teal)}
    {slab([2.9, 3.4, 0.14], [0, 0, 0.14], '#638993', 0.24)}
    {[-0.5, 0.5].map(offset => <React.Fragment key={offset}>
      {slab([0.055, 3.42, 0.10], [offset, 0, 0.25], teal)}
    </React.Fragment>)}
    {slab([2.95, 0.075, 0.12], [0, 0.87, 0.25], teal)}
    {slab([3.42, 0.16, 0.46], [0, -1.87, 0.16], brass)}
  </group>;
}

/** Set the parent ThreeCanvas shadows="soft". Actor feet rest at y=0. */
export function Platform() {
  const terrazzo = useMemo(makeTerrazzo, []);
  useEffect(() => () => terrazzo.dispose(), [terrazzo]);
  return <>
    <color attach="background" args={['#97adb1']} />
    <hemisphereLight args={['#e0f2fb', '#b19476', 1.05]} />
    <directionalLight position={[-6, 11, 7]} color="#ffdfac" intensity={2.5} castShadow
      shadow-mapSize-width={2048} shadow-mapSize-height={2048}
      shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12}
      shadow-camera-near={0.5} shadow-camera-far={40} shadow-normalBias={0.023} shadow-bias={-0.00015} />
    <directionalLight position={[4, 7, -5]} color="#a5deee" intensity={1.1} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[40, 30]} />
      <meshStandardMaterial map={terrazzo} roughness={0.84} />
    </mesh>
    {slab([36, 8.2, 0.45], [0, 4.1, -7.6], '#d9cab0')}
    {slab([36, 1.42, 0.12], [0, 0.71, -7.31], teal)}
    {slab([36, 0.12, 0.22], [0, 1.45, -7.25], brass, 0.4)}
    {[-12, -8, -4, 0, 4, 8, 12].map(x => <WindowBay key={x} x={x} />)}
    {[-10, -6, -2, 2, 6, 10].map(x => <GlobeLamp key={x} x={x} />)}
    {slab([36, 0.3, 0.35], [0, 7.95, -4.8], teal, 0.35)}
    {slab([36, 0.12, 2.6], [0, 8.18, -6], '#d5b993')}
    {[-10, -6, 6, 10].map(x => <group key={x} position={[x, 0, -4.8]}>
      {slab([0.55, 0.22, 0.55], [0, 0.11, 0], '#535e59')}
      {slab([0.24, 7.76, 0.24], [0, 4.1, 0], teal, 0.35)}
      {[-1, 1].map(side => <group key={side} position={[side * 0.58, 7.26, 0]} rotation={[0, 0, -side * Math.PI / 4]}>
        {slab([0.11, 1.75, 0.16], [0, 0, 0], teal, 0.35)}
      </group>)}
    </group>)}
    <StationSign />
  </>;
}
