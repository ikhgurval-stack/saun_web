'use client';

import { Html } from '@react-three/drei';
import { useMemo } from 'react';
import { BufferGeometry, Vector3, type Color } from 'three';

type Vec3 = [number, number, number];

type Props = {
  a: Vec3;
  b: Vec3;
  offset: Vec3;
  tick: number;
  label: string;
  color: Color;
  visible: boolean;
};

/**
 * Tehnikiin zurgiin hemjeenii shugam: a, b tsegees offset-eer zaasan tuslah shugam, 45°-iin naluu temdeg, gold ni shoshgo.
 * Shoshgo HTML (clamp ondortei) tul saitiin fonttoi unshigdana; haragdahgui ued render hiihgui tul frame burt DOM hodlohgui.
 */
export function DimensionLine({ a, b, offset, tick, label, color, visible }: Props) {
  const { geometry, middle } = useMemo(() => {
    const start = new Vector3(...a);
    const end = new Vector3(...b);
    const shift = new Vector3(...offset);
    const lineStart = start.clone().add(shift);
    const lineEnd = end.clone().add(shift);
    const outward = shift.clone().normalize();
    const along = lineEnd.clone().sub(lineStart).normalize();
    const slash = along.clone().add(outward).normalize().multiplyScalar(tick / 2);
    const overshoot = outward.clone().multiplyScalar(tick / 2);
    return {
      geometry: new BufferGeometry().setFromPoints([
        start, lineStart.clone().add(overshoot),
        end, lineEnd.clone().add(overshoot),
        lineStart, lineEnd,
        lineStart.clone().sub(slash), lineStart.clone().add(slash),
        lineEnd.clone().sub(slash), lineEnd.clone().add(slash),
      ]),
      middle: lineStart.clone().add(lineEnd).multiplyScalar(0.5),
    };
  }, [a, b, offset, tick]);

  return (
    <group visible={visible}>
      <lineSegments geometry={geometry}>
        <lineBasicMaterial color={color} />
      </lineSegments>
      {visible && (
        <Html position={middle} center zIndexRange={[1, 0]} style={{ pointerEvents: 'none' }}>
          <span className="type-dimension block whitespace-nowrap bg-paper px-2 text-ink">{label}</span>
        </Html>
      )}
    </group>
  );
}
