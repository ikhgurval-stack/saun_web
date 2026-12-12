'use client';

import { useMemo } from 'react';
import { BoxGeometry, EdgesGeometry, LineBasicMaterial, MeshStandardMaterial, type Color } from 'three';
import type { Room } from '@/data/rooms';
import { roomLayout, type Box, type Slab as LayerSlab } from '@/data/roomLayout';

export type RoomPalette = {
  shell: Color;
  frame: Color;
  foil: Color;
  lining: Color;
  heater: Color;
  glass: Color;
  led: Color;
  edge: Color;
};

export type Grow = 'x' | 'y' | 'z' | 'y-down';

type Vec3 = [number, number, number];

const m = (mm: number) => mm / 1000;

/**
 * Neg saaral hairtsag (hemjee mm-eer). Grow tenhlegiin daguu 0-ees buten hurtel osgoj haruuldag tul pivot ni
 * osoltiin ehlel deer baina; grow, surface-iig userData-d hadgalj RoomAssembly ashiglana.
 */
function Slab({ box, grow, surface, material, edge }: { box: Box; grow: Grow; surface?: string; material: MeshStandardMaterial; edge: LineBasicMaterial }) {
  const { geometry, edges, pivot, offset } = useMemo(() => {
    const centre: Vec3 = [m((box.x0 + box.x1) / 2), m((box.y0 + box.y1) / 2), m((box.z0 + box.z1) / 2)];
    const pivot: Vec3 = [
      grow === 'x' ? m(box.x0) : centre[0],
      grow === 'y' ? m(box.y0) : grow === 'y-down' ? m(box.y1) : centre[1],
      grow === 'z' ? m(box.z0) : centre[2],
    ];
    const geometry = new BoxGeometry(m(box.x1 - box.x0), m(box.y1 - box.y0), m(box.z1 - box.z0));
    return {
      geometry,
      edges: new EdgesGeometry(geometry),
      pivot,
      offset: [centre[0] - pivot[0], centre[1] - pivot[1], centre[2] - pivot[2]] as Vec3,
    };
  }, [box, grow]);

  return (
    <group position={pivot} userData={{ grow, surface }}>
      <mesh geometry={geometry} material={material} position={offset} />
      <lineSegments geometry={edges} material={edge} position={offset} />
    </group>
  );
}

/**
 * C-giin parametrt oroo saaral hairtsgaar: huuchin bulan, karkas, folga, dotorlogoo, suudal, zuuh, LED, shilen urd hana,
 * haalga. Buleg bur nertei bogood RoomAssembly tedniig guilgeltiin daraallaar osgono.
 */
export function SaunaRoom({ room, palette }: { room: Room; palette: RoomPalette }) {
  const layout = useMemo(() => roomLayout(room), [room]);
  const materials = useMemo(
    () => ({
      shell: new MeshStandardMaterial({ color: palette.shell, roughness: 1 }),
      frame: new MeshStandardMaterial({ color: palette.frame, roughness: 1 }),
      foil: new MeshStandardMaterial({ color: palette.foil, roughness: 0.4, metalness: 0.4 }),
      lining: new MeshStandardMaterial({ color: palette.lining, roughness: 0.9 }),
      heater: new MeshStandardMaterial({ color: palette.heater, roughness: 0.6 }),
      glass: new MeshStandardMaterial({ color: palette.glass, roughness: 0.1, transparent: true, opacity: 0.25 }),
      led: new MeshStandardMaterial({ color: palette.led, emissive: palette.led, emissiveIntensity: 0.5 }),
      edge: new LineBasicMaterial({ color: palette.edge, transparent: true, opacity: 0.3 }),
    }),
    [palette],
  );
  const layer = (slabs: LayerSlab[], material: MeshStandardMaterial, walls: Grow) =>
    slabs.map((slab) => (
      <Slab
        key={slab.surface}
        box={slab.box}
        grow={slab.surface === 'ceiling' ? 'z' : walls}
        surface={slab.surface}
        material={material}
        edge={materials.edge}
      />
    ));

  const { hinge, leaf } = useMemo(() => {
    const { door } = layout;
    const hingeZ = (door.z0 + door.z1) / 2;
    return {
      hinge: [m(door.x0), 0, m(hingeZ)] as Vec3,
      leaf: { x0: 0, x1: door.x1 - door.x0, y0: door.y0, y1: door.y1, z0: door.z0 - hingeZ, z1: door.z1 - hingeZ } as Box,
    };
  }, [layout]);

  return (
    <group position={[-m(room.width) / 2, 0, -m(room.depth) / 2]}>
      <group name="shell">
        {layout.shell.map((box, i) => (
          <Slab key={i} box={box} grow="y" material={materials.shell} edge={materials.edge} />
        ))}
      </group>
      <group name="frame">{layer(layout.frame, materials.frame, 'y')}</group>
      <group name="foil">{layer(layout.foil, materials.foil, 'y')}</group>
      <group name="lining">{layer(layout.lining, materials.lining, 'y-down')}</group>
      <group name="benches">
        {layout.benches.map((box, i) => (
          <Slab key={i} box={box} grow="x" material={materials.lining} edge={materials.edge} />
        ))}
      </group>
      <group name="heater">
        <Slab box={layout.heater} grow="y" material={materials.heater} edge={materials.edge} />
      </group>
      <group name="led">
        {layout.led.map((box, i) => (
          <Slab key={i} box={box} grow="x" material={materials.led} edge={materials.edge} />
        ))}
      </group>
      <group name="front">
        {layout.front.map((box, i) => (
          <Slab key={i} box={box} grow="y" material={materials.glass} edge={materials.edge} />
        ))}
      </group>
      <group name="door" position={hinge}>
        <Slab box={leaf} grow="y" material={room.door.glass ? materials.glass : materials.lining} edge={materials.edge} />
      </group>
    </group>
  );
}
