'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import { BoxGeometry, Color, EdgesGeometry, LineBasicMaterial, Matrix4, MeshStandardMaterial, Vector3, type InstancedMesh } from 'three';
import type { Room } from '@/data/rooms';
import { roomLayout, type Box, type Piece, type Surface } from '@/data/roomLayout';

export type RoomPalette = {
  shell: Color;
  frame: Color;
  insulation: Color;
  foil: Color;
  lining: Color;
  heater: Color;
  glass: Color;
  led: Color;
  edge: Color;
};

export type Grow = 'x' | 'y' | 'z' | 'y-down';
export type PieceShape = { centre: Vector3; size: Vector3; inward: Vector3 };

type Vec3 = [number, number, number];

const m = (mm: number) => mm / 1000;
const seal = 0.0001;
const sheet = 0.000001;
const unitBox = new BoxGeometry(1, 1, 1);
const inward: Record<Surface, Vector3> = {
  back: new Vector3(0, 0, 1),
  left: new Vector3(1, 0, 0),
  right: new Vector3(-1, 0, 0),
  ceiling: new Vector3(0, -1, 0),
};
const shapeOf = ({ surface, box }: Piece, flat: boolean): PieceShape => {
  const direction = inward[surface];
  const centre = new Vector3(m(box.x0 + box.x1) / 2, m(box.y0 + box.y1) / 2, m(box.z0 + box.z1) / 2);
  const size = new Vector3(m(box.x1 - box.x0), m(box.y1 - box.y0), m(box.z1 - box.z0));
  if (flat) {
    const axis = direction.x ? 'x' : direction.y ? 'y' : 'z';
    centre[axis] += (direction[axis] * size[axis]) / 2;
    size[axis] = sheet;
  } else {
    size.addScalar(seal);
  }
  return { centre, size, inward: direction };
};
const tone = (i: number) => {
  const noise = Math.sin(i * 12.9898) * 43758.5453;
  return 0.94 + 0.08 * (noise - Math.floor(noise));
};

/**
 * Neg saaral hairtsag (hemjee mm-eer). Grow tenhlegiin daguu 0-ees buten hurtel osgoj haruuldag tul pivot ni
 * osoltiin ehlel deer baina; grow-g userData-d hadgalj RoomAssembly ashiglana.
 */
function Slab({ box, grow, material, edge }: { box: Box; grow: Grow; material: MeshStandardMaterial; edge: LineBasicMaterial }) {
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
    <group position={pivot} userData={{ grow }}>
      <mesh geometry={geometry} material={material} position={offset} />
      <lineSegments geometry={edges} material={edge} position={offset} />
    </group>
  );
}

/**
 * Davtagdah ed angiig (bagana, dulaalga, folga, mod, banz) neg InstancedMesh-eer zurna: davharga bur neg draw call.
 * Zaagaar ar tal tseg tseg bolj haragdahgui baihaar hemjeeg 0.1 mm tomruulna; nimgen folgiig (flat) oroonii talaasaa
 * huudas bolgoj zurna. tones ued banz bur ongoor ylgaatai; RoomAssembly userData.shapes-ees unshij hodolgono.
 */
function Pieces({
  name,
  pieces,
  material,
  flat = false,
  tones = false,
}: {
  name: string;
  pieces: Piece[];
  material: MeshStandardMaterial;
  flat?: boolean;
  tones?: boolean;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const shapes = useMemo(() => pieces.map((piece) => shapeOf(piece, flat)), [pieces, flat]);

  useLayoutEffect(() => {
    const target = mesh.current;
    if (!target) return;
    const matrix = new Matrix4();
    const color = new Color();
    shapes.forEach(({ centre, size }, i) => {
      target.setMatrixAt(i, matrix.makeScale(size.x, size.y, size.z).setPosition(centre));
      if (tones) target.setColorAt(i, color.setScalar(tone(i)));
    });
    target.instanceMatrix.needsUpdate = true;
    if (target.instanceColor) target.instanceColor.needsUpdate = true;
  }, [shapes, tones]);

  return (
    <instancedMesh
      ref={mesh}
      name={name}
      args={[unitBox, material, shapes.length]}
      frustumCulled={false}
      userData={{ shapes }}
    />
  );
}

/**
 * C-giin parametrt oroo: huuchin bulan, karkas, dulaalga, folga, agaariin zainii mod, dotorlogoonii banz, suudal, zuuh,
 * LED, shilen urd hana, haalga. Heseg bur nertei bogood RoomAssembly tedniig guilgeltiin daraallaar haruulna.
 */
export function SaunaRoom({ room, palette }: { room: Room; palette: RoomPalette }) {
  const layout = useMemo(() => roomLayout(room), [room]);
  const materials = useMemo(
    () => ({
      shell: new MeshStandardMaterial({ color: palette.shell, roughness: 1 }),
      frame: new MeshStandardMaterial({ color: palette.frame, roughness: 1 }),
      insulation: new MeshStandardMaterial({ color: palette.insulation, roughness: 1 }),
      foil: new MeshStandardMaterial({ color: palette.foil, roughness: 0.4, metalness: 0.4 }),
      lining: new MeshStandardMaterial({ color: palette.lining, roughness: 0.9 }),
      heater: new MeshStandardMaterial({ color: palette.heater, roughness: 0.6 }),
      glass: new MeshStandardMaterial({ color: palette.glass, roughness: 0.1, transparent: true, opacity: 0.25 }),
      led: new MeshStandardMaterial({ color: palette.led, emissive: palette.led, emissiveIntensity: 0.5 }),
      edge: new LineBasicMaterial({ color: palette.edge, transparent: true, opacity: 0.3 }),
    }),
    [palette],
  );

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
      <Pieces name="frame" pieces={layout.frame} material={materials.frame} />
      <Pieces name="insulation" pieces={layout.insulation} material={materials.insulation} />
      <Pieces name="foil" pieces={layout.foil} material={materials.foil} flat />
      <Pieces name="battens" pieces={layout.battens} material={materials.frame} />
      <Pieces name="boards" pieces={layout.boards} material={materials.lining} tones />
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
