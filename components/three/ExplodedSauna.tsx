'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { LineBasicMaterial, LineSegments, Mesh, MeshStandardMaterial, Vector3, type Group, type Object3D } from 'three';
import { diameter, mm, nbsp } from '@/components/ui/format';
import type { Sauna } from '@/data/saunas';
import { saunaLayout } from '@/data/saunaLayout';
import { site } from '@/data/site';
import { BarrelSauna, readPalette, type Palette } from './BarrelSauna';
import { DimensionLine } from './DimensionLine';
import { maxPixelRatio } from './webgl';

gsap.registerPlugin(ScrollTrigger);

type Vec3 = [number, number, number];
type Layer = keyof typeof site.layers;

const m = (mm: number) => mm / 1000;
const fov = 30;
const polar = (58 * Math.PI) / 180;
const azimuth = (28 * Math.PI) / 180;
const turn = -(60 * Math.PI) / 180;
const ghost = { wood: 0.12, edge: 0.06 };
const layers = Object.keys(site.layers) as Layer[];
const steps = layers.length + 1;

/**
 * Zadraltiin zaig (mm) zagvariin hemjeenees tootsno: banznii tor dotor ni orgogdson ed angi bagtah hemjeetei teldeg,
 * tuuz togsgoloor gulsaj gardag tul yu ch nevt garahgui. Buten bolon buren zadarsan uyiin kameriin hureeg ch end tootsno.
 */
function explodePlan(sauna: Sauna) {
  const layout = saunaLayout(sauna);
  const { radius, innerRadius, chimney } = layout;
  const centre = sauna.length / 2;
  const lift = { benches: 0.45 * radius, heater: 0.3 * radius };

  const reach = Math.max(
    ...layout.benches.map((bench) => Math.hypot(bench.width / 2, bench.top + lift.benches - radius)),
    Math.hypot(layout.heater.x0, layout.heater.y1 + lift.heater - radius),
    chimney ? Math.hypot(Math.abs(chimney.x) + chimney.diameter / 2, chimney.roofInner + lift.heater - radius) : 0,
  );
  const staves = Math.max(0.7 * radius, reach - innerRadius + 0.1 * radius);

  const wallPark = centre + 0.5 * radius;
  const walls = {
    front: wallPark - (layout.walls.front.z1 - centre),
    back: wallPark - (centre - layout.walls.back.z0),
  };

  const back = layout.bands.z.filter((z) => z <= centre).sort((a, b) => a - b);
  const front = layout.bands.z.filter((z) => z > centre).sort((a, b) => b - a);
  const park = (order: number) => wallPark + 0.35 * radius + order * 0.2 * radius;
  const bands = layout.bands.z.map((z) => (z <= centre ? centre - park(back.indexOf(z)) : centre + park(front.indexOf(z))));

  const chimneyTop = chimney ? Math.hypot(Math.abs(chimney.x) + chimney.diameter / 2, chimney.y1 - radius) : 0;
  const dimensions = 1.4 * radius;
  const farthestBand = park(Math.max(back.length, front.length) - 1) + layout.bands.width / 2;

  const r = m(radius);
  const half = m(centre);
  return {
    lift,
    staves,
    walls,
    bands,
    fit: {
      assembled: Math.hypot(Math.max(dimensions, chimneyTop), centre),
      exploded: Math.hypot(Math.max(radius + staves, chimneyTop + staves), farthestBand),
    },
    axis: r,
    diameterLine: { a: [-r, r, half] as Vec3, b: [r, r, half] as Vec3, offset: [0, -1.3 * r, 0] as Vec3 },
    lengthLine: { a: [r, r, -half] as Vec3, b: [r, r, half] as Vec3, offset: [0.3 * r, 0, 0] as Vec3 },
    tick: 0.08 * r,
  };
}

type Rig = {
  staves: { object: Object3D; angle: number }[];
  bands: { object: Object3D; z: number; park: number }[];
  walls: { object: Object3D; z: number; travel: number }[];
  benches: { object: Object3D; y: number }[];
  heater: { object: Object3D; y: number }[];
  ghostWood: MeshStandardMaterial;
  ghostEdge: LineBasicMaterial;
  edgeOpacity: number;
};

type Refs = {
  track: RefObject<HTMLDivElement | null>;
  stage: RefObject<HTMLDivElement | null>;
  legend: RefObject<HTMLDivElement | null>;
};

/**
 * Guilgeltiig (ScrollTrigger, scroll-jacking-gui) davharga buriin 0–1 utga bolgoj, frame burt ed angiig bairluulna.
 * Banz zadarsnii daraa ghost bolj budgerne; reduced motion ued zagvar hemjeenii shugamtaigaa buten, hodolgoongui.
 */
function Explode({ sauna, palette, animate, track, stage, legend }: Refs & { sauna: Sauna; palette: Palette; animate: boolean }) {
  const plan = useMemo(() => explodePlan(sauna), [sauna]);
  const model = useRef<Group>(null);
  const rig = useRef<Rig | null>(null);
  const amounts = useRef({ staves: 0, bands: 0, walls: 0, benches: 0, heater: 0, turn: 0, zoom: 0, ghost: 0 });
  const [assembled, setAssembled] = useState(true);
  const { camera, invalidate, size } = useThree();

  useLayoutEffect(() => {
    const root = model.current;
    if (!root) return;
    const parts = (name: string) => root.getObjectByName(name)?.children ?? [];
    const centre = m(sauna.length / 2);
    const staves = parts('staves');

    const pieces = staves.flatMap((stave) => stave.children);
    const wood = pieces.find((piece): piece is Mesh => piece instanceof Mesh)?.material as MeshStandardMaterial;
    const edge = pieces.find((piece): piece is LineSegments => piece instanceof LineSegments)?.material as LineBasicMaterial;
    const ghostWood = wood.clone();
    const ghostEdge = edge.clone();
    ghostWood.transparent = true;
    const swap = (from: { wood: unknown; edge: unknown }, to: { wood: MeshStandardMaterial; edge: LineBasicMaterial }) => {
      for (const piece of pieces) {
        if (piece instanceof Mesh && piece.material === from.wood) piece.material = to.wood;
        if (piece instanceof LineSegments && piece.material === from.edge) piece.material = to.edge;
      }
    };
    swap({ wood, edge }, { wood: ghostWood, edge: ghostEdge });

    rig.current = {
      staves: staves.map((object) => ({ object, angle: object.rotation.z })),
      bands: parts('bands').map((object, i) => ({ object, z: object.position.z, park: m(plan.bands[i]) })),
      walls: parts('walls').map((object) => ({
        object,
        z: object.position.z,
        travel: object.position.z < centre ? -m(plan.walls.back) : m(plan.walls.front),
      })),
      benches: parts('benches').map((object) => ({ object, y: object.position.y })),
      heater: parts('heater').map((object) => ({ object, y: object.position.y })),
      ghostWood,
      ghostEdge,
      edgeOpacity: edge.opacity,
    };
    return () => {
      swap({ wood: ghostWood, edge: ghostEdge }, { wood, edge });
      ghostWood.dispose();
      ghostEdge.dispose();
    };
  }, [plan, sauna]);

  useLayoutEffect(() => {
    const trackElement = track.current;
    const stageElement = stage.current;
    const items = [...(legend.current?.querySelectorAll('li') ?? [])];
    if (!animate || !trackElement || !stageElement) return;

    let active = -2;
    const highlight = (progress: number) => {
      const step = Math.min(steps - 1, Math.floor(progress * steps)) - 1;
      if (step === active) return;
      active = step;
      items.forEach((item, i) => {
        item.style.opacity = step < 0 || i === step ? '' : '0.3';
      });
      setAssembled(step < 0);
    };

    const stickyTop = () => parseFloat(getComputedStyle(stageElement).top);
    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: 'power1.inOut', duration: 1 },
        scrollTrigger: {
          trigger: trackElement,
          start: () => `top ${stickyTop()}px`,
          end: () => `bottom ${stickyTop() + stageElement.offsetHeight}px`,
          scrub: 0.4,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            highlight(self.progress);
            invalidate();
          },
        },
      });
      timeline.to(amounts.current, { turn: 1, ease: 'none', duration: steps }, 0);
      timeline.to(amounts.current, { zoom: 1, duration: 3 }, 1);
      layers.forEach((layer, i) => timeline.to(amounts.current, { [layer]: 1 }, i + 1));
      timeline.to(amounts.current, { ghost: 1 }, 2);
    });
    return () => {
      context.revert();
      items.forEach((item) => {
        item.style.opacity = '';
      });
    };
  }, [animate, invalidate, track, stage, legend]);

  useFrame(() => {
    const parts = rig.current;
    const root = model.current;
    if (!parts || !root) return;
    const amount = amounts.current;
    for (const { object, angle } of parts.staves) {
      const out = m(plan.staves) * amount.staves;
      object.position.set(Math.cos(angle) * out, Math.sin(angle) * out, 0);
    }
    parts.ghostWood.opacity = 1 - (1 - ghost.wood) * amount.ghost;
    parts.ghostEdge.opacity = parts.edgeOpacity - (parts.edgeOpacity - ghost.edge) * amount.ghost;
    for (const band of parts.bands) band.object.position.z = band.z + (band.park - band.z) * amount.bands;
    for (const wall of parts.walls) wall.object.position.z = wall.z + wall.travel * amount.walls;
    for (const bench of parts.benches) bench.object.position.y = bench.y + m(plan.lift.benches) * amount.benches;
    for (const part of parts.heater) part.object.position.y = part.y + m(plan.lift.heater) * amount.heater;
    root.rotation.y = turn * amount.turn;

    const halfHeight = ((fov / 2) * Math.PI) / 180;
    const halfWidth = Math.atan(Math.tan(halfHeight) * (size.width / size.height));
    const fit = plan.fit.assembled + (plan.fit.exploded - plan.fit.assembled) * amount.zoom;
    const distance = m(fit) / Math.sin(Math.min(halfHeight, halfWidth));
    const target = new Vector3(0, plan.axis, 0);
    camera.position.set(
      distance * Math.sin(polar) * Math.sin(azimuth),
      plan.axis + distance * Math.cos(polar),
      distance * Math.sin(polar) * Math.cos(azimuth),
    );
    camera.lookAt(target);
  });

  return (
    <group ref={model}>
      <BarrelSauna sauna={sauna} palette={palette} />
      <DimensionLine {...plan.diameterLine} tick={plan.tick} label={diameter(sauna.outerDiameter)} color={palette.edge} visible={assembled} />
      <DimensionLine {...plan.lengthLine} tick={plan.tick} label={`L${nbsp}${mm(sauna.length)}`} color={palette.edge} visible={assembled} />
    </group>
  );
}

type Props = Refs & {
  sauna: Sauna;
  animate: boolean;
  onReady: () => void;
};

/**
 * A huvilbariin nuurnii 3D (three.js, GSAP): guilgehed saun ergej, davhargaaraa zadarna.
 * Tom module tul ExplodedView uuniig huudas achaalagdsanii daraa l tatna.
 */
export function ExplodedSauna({ sauna, animate, onReady, track, stage, legend }: Props) {
  const palette = useMemo(readPalette, []);
  return (
    <Canvas flat frameloop="demand" dpr={[1, maxPixelRatio()]} camera={{ fov, near: 0.1, far: 200 }} onCreated={onReady}>
      <ambientLight intensity={1.6} />
      <directionalLight position={[4, 8, 6]} intensity={2.4} />
      <Explode sauna={sauna} palette={palette} animate={animate} track={track} stage={stage} legend={legend} />
    </Canvas>
  );
}
