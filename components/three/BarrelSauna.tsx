'use client';

import { useMemo } from 'react';
import {
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  EdgesGeometry,
  ExtrudeGeometry,
  LineBasicMaterial,
  MeshStandardMaterial,
  Path,
  Shape,
  type Color,
} from 'three';
import type { Sauna } from '@/data/saunas';
import { saunaLayout } from '@/data/saunaLayout';
import { cssColor } from './colors';

export type Palette = { wood: Color; steel: Color; glass: Color; heater: Color; edge: Color };

type Layout = ReturnType<typeof saunaLayout>;
type Rect = { x0: number; x1: number; y0: number; y1: number };
type Vec3 = [number, number, number];

const m = (mm: number) => mm / 1000;
const edgeAngle = 20;

/**
 * Torhon saunii materialiin ongo, CSS huvisagchaas.
 */
export function readPalette(): Palette {
  return {
    wood: cssColor('--color-wood'),
    steel: cssColor('--color-line'),
    glass: cssColor('--color-paper'),
    heater: cssColor('--color-ink'),
    edge: cssColor('--color-ink'),
  };
}

/**
 * Neg banz: R ba R − zuzaan radiustai, 2π/n ontsogtei tsagirgan sektor, urtaar ni shahsan.
 * Gadna gadarguu yg R deer tul diametr ogogdoltei millimetr hurtel taarna.
 */
function staveGeometry(layout: Layout, length: number) {
  const half = layout.staves.angle / 2;
  const shape = new Shape()
    .absarc(0, 0, m(layout.radius), -half, half, false)
    .absarc(0, 0, m(layout.innerRadius), half, -half, true);
  return new ExtrudeGeometry(shape, { depth: m(length), bevelEnabled: false, curveSegments: 2 });
}

function wallGeometry(layout: Layout, opening: Rect | null) {
  const shape = new Shape().absarc(0, 0, m(layout.innerRadius), 0, 2 * Math.PI, false);
  if (opening) {
    const y0 = m(opening.y0 - layout.radius);
    const y1 = m(opening.y1 - layout.radius);
    shape.holes.push(
      new Path()
        .moveTo(m(opening.x0), y0)
        .lineTo(m(opening.x1), y0)
        .lineTo(m(opening.x1), y1)
        .lineTo(m(opening.x0), y1)
        .closePath(),
    );
  }
  return new ExtrudeGeometry(shape, { depth: m(layout.board), bevelEnabled: false, curveSegments: 64 });
}

function box(width: number, height: number, depth: number) {
  return new BoxGeometry(m(width), m(height), m(depth));
}

function pipe(diameter: number, height: number) {
  return new CylinderGeometry(m(diameter / 2), m(diameter / 2), m(height), 32);
}

/**
 * Zagvariin buh geometry-g saunaLayout-aas uusgene. Yndangiin deevrees deeshih hesgiig nevtelj garah banzand ni
 * zalgadag tul A-d banztaigaa hamt zadarch, oor ed angiig nevt garahgui.
 */
function buildParts(sauna: Sauna) {
  const layout = saunaLayout(sauna);
  const { walls, interior, floor, door, heater, chimney, bands } = layout;
  const axis = m(layout.radius);
  const middle = (a: number, b: number) => m((a + b) / 2);
  const doorThickness = layout.glassDoor ? layout.glassThickness : layout.board;
  const staveAngles = Array.from({ length: layout.staves.count }, (_, i) => layout.staves.first + i * layout.staves.angle);

  const roofPipe = chimney && (() => {
    const angle = staveAngles[chimney.stave];
    const x = m(chimney.x);
    const y = middle(chimney.roofInner, chimney.y1) - axis;
    return {
      stave: chimney.stave,
      geometry: pipe(chimney.diameter, chimney.y1 - chimney.roofInner),
      position: [x * Math.cos(angle) + y * Math.sin(angle), -x * Math.sin(angle) + y * Math.cos(angle), m(chimney.z)] as Vec3,
      rotation: -angle,
    };
  })();

  return {
    axis,
    staveAngles,
    stave: staveGeometry(layout, sauna.length),
    band: new CylinderGeometry(m(bands.outerRadius), m(bands.outerRadius), m(bands.width), 128, 1, true),
    bandPositions: bands.z.map((z): Vec3 => [0, axis, m(z)]),
    backWall: { geometry: wallGeometry(layout, layout.window), z: m(walls.back.z0) },
    frontWall: { geometry: wallGeometry(layout, door), z: m(walls.front.z0) },
    door: {
      geometry: box(door.x1 - door.x0, door.y1 - door.y0, doorThickness),
      position: [0, middle(door.y0, door.y1), middle(walls.front.z0, walls.front.z1)] as Vec3,
    },
    window: layout.window && {
      geometry: box(layout.window.x1 - layout.window.x0, layout.window.y1 - layout.window.y0, layout.glassThickness),
      position: [0, middle(layout.window.y0, layout.window.y1), middle(walls.back.z0, walls.back.z1)] as Vec3,
    },
    floor: {
      geometry: box(floor.width, floor.top - floor.bottom, interior.z1 - interior.z0),
      position: [0, middle(floor.bottom, floor.top), middle(interior.z0, interior.z1)] as Vec3,
    },
    benches: layout.benches.map((bench) => ({
      geometry: box(bench.width, bench.top - bench.bottom, bench.z1 - bench.z0),
      position: [0, middle(bench.bottom, bench.top), middle(bench.z0, bench.z1)] as Vec3,
    })),
    heater: {
      geometry: box(heater.x1 - heater.x0, heater.y1 - heater.y0, heater.z1 - heater.z0),
      position: [middle(heater.x0, heater.x1), middle(heater.y0, heater.y1), middle(heater.z0, heater.z1)] as Vec3,
    },
    flue: chimney && {
      geometry: pipe(chimney.diameter, chimney.roofInner - chimney.y0),
      position: [m(chimney.x), middle(chimney.y0, chimney.roofInner), m(chimney.z)] as Vec3,
    },
    roofPipe,
  };
}

function Outlined({ geometry, material, edge }: { geometry: BoxGeometry | ExtrudeGeometry; material: MeshStandardMaterial; edge: LineBasicMaterial }) {
  const edges = useMemo(() => new EdgesGeometry(geometry, edgeAngle), [geometry]);
  return (
    <>
      <mesh geometry={geometry} material={material} />
      <lineSegments geometry={edges} material={edge} />
    </>
  );
}

/**
 * Parametrt torhon saun; ogogdliin neg toog oorchlohod buheldee taaran shinechlegdene. Ed angiud staves, bands,
 * walls, floor, benches, heater nertei bulegt huvaagdsan; A zadrahdaa edgeeriig nereer ni olno.
 */
export function BarrelSauna({ sauna, palette }: { sauna: Sauna; palette: Palette }) {
  const parts = useMemo(() => buildParts(sauna), [sauna]);
  const materials = useMemo(
    () => ({
      wood: new MeshStandardMaterial({ color: palette.wood, roughness: 0.9 }),
      steel: new MeshStandardMaterial({ color: palette.steel, roughness: 0.35, metalness: 0.6, side: DoubleSide }),
      glass: new MeshStandardMaterial({ color: palette.glass, roughness: 0.1, transparent: true, opacity: 0.3 }),
      heater: new MeshStandardMaterial({ color: palette.heater, roughness: 0.6, metalness: 0.3 }),
      edge: new LineBasicMaterial({ color: palette.edge, transparent: true, opacity: 0.35 }),
    }),
    [palette],
  );
  const { roofPipe } = parts;

  return (
    <group position={[0, 0, -m(sauna.length) / 2]}>
      <group name="staves" position={[0, parts.axis, 0]}>
        {parts.staveAngles.map((angle, i) => (
          <group key={i} rotation={[0, 0, angle]}>
            <Outlined geometry={parts.stave} material={materials.wood} edge={materials.edge} />
            {roofPipe?.stave === i && (
              <mesh
                geometry={roofPipe.geometry}
                material={materials.steel}
                position={roofPipe.position}
                rotation={[0, 0, roofPipe.rotation]}
              />
            )}
          </group>
        ))}
      </group>

      <group name="bands">
        {parts.bandPositions.map((position, i) => (
          <mesh key={i} geometry={parts.band} material={materials.steel} position={position} rotation={[Math.PI / 2, 0, 0]} />
        ))}
      </group>

      <group name="walls">
        <group position={[0, parts.axis, parts.backWall.z]}>
          <Outlined geometry={parts.backWall.geometry} material={materials.wood} edge={materials.edge} />
        </group>
        <group position={[0, parts.axis, parts.frontWall.z]}>
          <Outlined geometry={parts.frontWall.geometry} material={materials.wood} edge={materials.edge} />
        </group>
        <mesh
          geometry={parts.door.geometry}
          material={sauna.door.glass ? materials.glass : materials.wood}
          position={parts.door.position}
        />
        {parts.window && <mesh geometry={parts.window.geometry} material={materials.glass} position={parts.window.position} />}
      </group>

      <group name="floor" position={parts.floor.position}>
        <Outlined geometry={parts.floor.geometry} material={materials.wood} edge={materials.edge} />
      </group>

      <group name="benches">
        {parts.benches.map((bench, i) => (
          <group key={i} position={bench.position}>
            <Outlined geometry={bench.geometry} material={materials.wood} edge={materials.edge} />
          </group>
        ))}
      </group>

      <group name="heater">
        <mesh geometry={parts.heater.geometry} material={materials.heater} position={parts.heater.position} />
        {parts.flue && <mesh geometry={parts.flue.geometry} material={materials.steel} position={parts.flue.position} />}
      </group>
    </group>
  );
}
