'use client';

import { ContactShadows, OrbitControls } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { saunas, type Sauna } from '@/data/saunas';
import { saunaLayout } from '@/data/saunaLayout';
import { BarrelSauna, readPalette } from './BarrelSauna';
import { maxPixelRatio } from './webgl';

const m = (mm: number) => mm / 1000;
const fov = 30;
const polar = (70 * Math.PI) / 180;
const azimuth = (35 * Math.PI) / 180;

const distance =
  Math.max(
    ...saunas.map((sauna) => {
      const layout = saunaLayout(sauna);
      return m(Math.hypot(layout.bands.outerRadius, layout.height / 2, sauna.length / 2));
    }),
  ) / Math.sin(((fov / 2) * Math.PI) / 180);

/**
 * Saunag hajuu tiish chirj erguulne. OrbitControls element deeree buh touch hodolgooniig haadag tul canvas-d
 * pan-y tavij, utsan deer bosoo guilgeltiig huudsand butsaana.
 */
function TurnControls({ centre, damping }: { centre: number; damping: boolean }) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    canvas.style.touchAction = 'pan-y';
  }, [canvas]);
  return (
    <OrbitControls
      domElement={canvas}
      target={[0, centre, 0]}
      enableZoom={false}
      enablePan={false}
      minPolarAngle={polar}
      maxPolarAngle={polar}
      enableDamping={damping}
    />
  );
}

type Props = {
  sauna: Sauna;
  onReady: () => void;
};

/**
 * B huvilbariin jijig 3D. Kameriin zai buh zagvart ijil (hamgiin tom zagvariin hureeleh bombortsgoor) tul neg
 * masshtabaar haragdaj, erguulsen ch kadraas garahgui. frameloop demand tul hodlohgui ued GPU ajillahgui.
 */
export function SaunaScene({ sauna, onReady }: Props) {
  const palette = useMemo(readPalette, []);
  const centre = m(saunaLayout(sauna).height / 2);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const camera = {
    fov,
    position: [
      distance * Math.sin(polar) * Math.sin(azimuth),
      centre + distance * Math.cos(polar),
      distance * Math.sin(polar) * Math.cos(azimuth),
    ] as [number, number, number],
  };

  return (
    <Canvas flat frameloop="demand" dpr={[1, maxPixelRatio()]} resize={{ scroll: false }} camera={camera} onCreated={onReady}>
      <ambientLight intensity={1.6} />
      <directionalLight position={[4, 8, 6]} intensity={2.4} />
      <BarrelSauna sauna={sauna} palette={palette} />
      <ContactShadows frames={1} scale={m(sauna.length) * 2} far={m(sauna.outerDiameter)} blur={2} opacity={0.35} color={palette.edge} />
      <TurnControls centre={centre} damping={!reducedMotion} />
    </Canvas>
  );
}
