'use client';

import { ContactShadows, OrbitControls } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { Color } from 'three';
import { saunas, type Sauna } from '@/data/saunas';
import { saunaLayout } from '@/data/saunaLayout';
import { BarrelSauna, type Palette } from './BarrelSauna';

const m = (mm: number) => mm / 1000;
const fov = 30;
// Only the turn around the vertical axis is free; a vertical drag stays with the page.
const polar = (70 * Math.PI) / 180;
const azimuth = (35 * Math.PI) / 180;

// One camera distance for every model keeps them all at the same scale. The bounding sphere
// of the largest model fits the view from any side the sauna can be turned to.
const distance =
  Math.max(
    ...saunas.map((sauna) => {
      const layout = saunaLayout(sauna);
      return m(Math.hypot(layout.bands.outerRadius, layout.height / 2, sauna.length / 2));
    }),
  ) / Math.sin(((fov / 2) * Math.PI) / 180);

// The 3D colours come from the same CSS variables as the rest of the site.
function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement);
  const color = (name: string) => new Color(css.getPropertyValue(name).trim());
  return {
    wood: color('--color-wood'),
    steel: color('--color-line'),
    glass: color('--color-paper'),
    heater: color('--color-ink'),
    edge: color('--color-ink'),
  };
}

// Turns the sauna by dragging sideways. The controls are attached to the canvas itself so that
// its touch-action can be set: OrbitControls blocks every touch gesture on its element, and a
// vertical swipe on a phone must keep scrolling the page.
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
    <Canvas flat frameloop="demand" dpr={[1, 2]} camera={camera} onCreated={onReady}>
      <ambientLight intensity={1.6} />
      <directionalLight position={[4, 8, 6]} intensity={2.4} />
      <BarrelSauna sauna={sauna} palette={palette} />
      <ContactShadows frames={1} scale={m(sauna.length) * 2} far={m(sauna.outerDiameter)} blur={2} opacity={0.35} color={palette.edge} />
      <TurnControls centre={centre} damping={!reducedMotion} />
    </Canvas>
  );
}
