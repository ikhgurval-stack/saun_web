'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  InstancedMesh,
  MathUtils,
  Matrix4,
  Mesh,
  Vector3,
  type AmbientLight,
  type Group,
  type MeshStandardMaterial,
  type Object3D,
  type PerspectiveCamera,
} from 'three';
import { mm } from '@/components/ui/format';
import type { Room } from '@/data/rooms';
import { roomLayout } from '@/data/roomLayout';
import { site } from '@/data/site';
import { cssColor } from './colors';
import { DimensionLine } from './DimensionLine';
import { SaunaRoom, type Grow, type PieceShape, type RoomPalette } from './SaunaRoom';
import { maxPixelRatio } from './webgl';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

type Vec3 = [number, number, number];
type Rect = { x: number; y: number; width: number; height: number };
type View = { width: number; height: number; frame: Rect };
type Pose = { position: Vector3; target: Vector3; fov: number };
type Part = { object: Object3D; grow: Grow };
type Layer = { name: string; beat: string; from: number; to: number; motion: 'grow' | 'slide' };
type Instance = { centre: Vector3; size: Vector3; axis: number; inward: Vector3 };
type LayerRig = Layer & { mesh: InstancedMesh; instances: Instance[]; shown: number };
type Rig = { layers: LayerRig[]; parts: Record<string, Part[]>; hinge?: Object3D; led?: MeshStandardMaterial };

const m = (mm: number) => mm / 1000;
const beats = site.story.beats.map((beat) => beat.id);
const smooth = (t: number) => t * t * (3 - 2 * t);
const within = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));
const mix = (a: Pose, b: Pose, t: number): Pose => ({
  position: a.position.clone().lerp(b.position, t),
  target: a.target.clone().lerp(b.target, t),
  fov: a.fov + (b.fov - a.fov) * t,
});

const layers: Layer[] = [
  { name: 'frame', beat: 'frame', from: 0, to: 0.55, motion: 'grow' },
  { name: 'insulation', beat: 'frame', from: 0.45, to: 1, motion: 'slide' },
  { name: 'foil', beat: 'foil', from: 0, to: 0.55, motion: 'grow' },
  { name: 'battens', beat: 'foil', from: 0.45, to: 1, motion: 'grow' },
  { name: 'boards', beat: 'lining', from: 0, to: 1, motion: 'slide' },
];
const slide = 0.3;
const matrix = new Matrix4();
const position = new Vector3();
const scale = new Vector3();

/**
 * Davhargiin yavtsaar (0–1) ed angi bur ooriin eeljind hodolno: daraallaaraa ehelj, neg zereg 6 orchim ni hodolj baina.
 * grow: hamgiin urt tenhlegiinhee daguu osno; slide: oroonii dotroos hana ruu shiljij bairandaa suuna.
 */
function placeLayer({ mesh, instances, motion }: LayerRig, amount: number) {
  const span = Math.min(0.4, 6 / instances.length);
  instances.forEach((instance, i) => {
    const start = instances.length > 1 ? (i / (instances.length - 1)) * (1 - span) : 0;
    const t = smooth(within(amount, start, start + span));
    position.copy(instance.centre);
    scale.copy(instance.size).multiplyScalar(t > 0 ? 1 : 0);
    if (motion === 'grow') {
      const length = instance.size.getComponent(instance.axis);
      scale.setComponent(instance.axis, length * t);
      position.setComponent(instance.axis, instance.centre.getComponent(instance.axis) - (length * (1 - t)) / 2);
    } else {
      position.addScaledVector(instance.inward, slide * (1 - t));
    }
    mesh.setMatrixAt(i, matrix.makeScale(scale.x, scale.y, scale.z).setPosition(position));
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.visible = amount > 0;
}

/**
 * Kameriin zam: alham bur deerh bairlal, harah tseg, fov. Bosoo (utas) bolon hevtee (computer) delgetsend tusdaa
 * zamtai; zai ni oroo frame-d buten bagtahaar bodogdono, suuliin hoyor tseg ni haalganii omno ba dotor.
 */
function cameraPoses(room: Room, view: View): Pose[] {
  const layout = roomLayout(room);
  const width = m(room.width);
  const depth = m(room.depth);
  const height = m(room.height);
  const portrait = view.width < view.height;
  const fov = portrait ? 40 : 30;
  const spread = Math.min(view.frame.width, view.frame.height) / view.height;
  const fit = Math.atan(Math.tan(MathUtils.degToRad(fov / 2)) * spread);
  const distance = Math.hypot(width, depth, height) / 2 / Math.sin(fit);

  const orbit = (azimuth: number, eye: number, look: number, scale: number): Pose => {
    const angle = MathUtils.degToRad(azimuth);
    const rise = (eye - look) * height;
    const flat = Math.sqrt(Math.max(0, (scale * distance) ** 2 - rise ** 2));
    return {
      position: new Vector3(Math.sin(angle) * flat, eye * height, Math.cos(angle) * flat),
      target: new Vector3(0, look * height, 0),
      fov,
    };
  };
  const orbits = portrait
    ? [orbit(26, 1.45, 0.38, 1), orbit(22, 0.82, 0.45, 0.95), orbit(16, 0.78, 0.5, 0.92), orbit(8, 0.62, 0.6, 0.9), orbit(4, 0.66, 0.42, 0.92)]
    : [orbit(35, 1.35, 0.35, 1), orbit(28, 0.8, 0.45, 0.95), orbit(20, 0.75, 0.5, 0.92), orbit(12, 0.62, 0.62, 0.9), orbit(6, 0.65, 0.42, 0.9)];

  const front = depth / 2;
  const doorX = m((layout.door.x0 + layout.door.x1) / 2) - width / 2;
  const eye = Math.min(0.72 * height, m(layout.door.y1) - 0.15);
  const lastBench = layout.benches[layout.benches.length - 1];
  const inside = m(((lastBench ? lastBench.z1 : layout.interior.z0) + layout.interior.z1) / 2) - front;
  return [
    ...orbits,
    { position: new Vector3(doorX, eye, front + 1.3), target: new Vector3(doorX, 0.5 * height, -front), fov },
    { position: new Vector3(doorX, eye, inside), target: new Vector3(0, 0.35 * height, -front + 0.1), fov: portrait ? 70 : 55 },
  ];
}

/**
 * Guilgeltiin yavtsaar (0–1) kameriig zam deer ni bairluulna: alham bur omnoh bairlalaas daraagiin bairlal ruu zoolon
 * shiljine; suuliin alhamd ehleed haalgand oirtood, daraa ni dotogsh orno.
 */
function poseAt(progress: number, poses: Pose[]): Pose {
  const beat = progress * beats.length;
  const enter = beats.indexOf('enter');
  if (beat >= enter) {
    const local = Math.min(1, beat - enter);
    return local < 0.5
      ? mix(poses[enter - 1], poses[enter], smooth(local * 2))
      : mix(poses[enter], poses[enter + 1], smooth(local * 2 - 1));
  }
  if (beat < 1) return poses[0];
  const i = Math.floor(beat);
  return mix(poses[i - 1], poses[i], smooth(beat - i));
}

type Refs = {
  track: RefObject<HTMLDivElement | null>;
  stage: RefObject<HTMLDivElement | null>;
  captions: RefObject<HTMLOListElement | null>;
  frame?: RefObject<HTMLDivElement | null>;
};

/**
 * Oroog kadrlah talbai (frame), ogoogui bol canvas buten. Kamer frame-iin tov ruu harahaar setViewOffset-eer proektsiig
 * shiljuulne; B-d kart oroog halhlahgui. Hemjee oorchlogdoh burt ResizeObserver dahin hemjine.
 */
function useView(frame: Refs['frame']) {
  const { camera, gl, invalidate } = useThree();
  const [view, setView] = useState<View | null>(null);

  useLayoutEffect(() => {
    const canvas = gl.domElement;
    const target = frame?.current ?? canvas;
    const measure = () => {
      const outer = canvas.getBoundingClientRect();
      const inner = target.getBoundingClientRect();
      if (!outer.width || !outer.height) return;
      setView({
        width: outer.width,
        height: outer.height,
        frame: { x: inner.left - outer.left, y: inner.top - outer.top, width: inner.width, height: inner.height },
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(canvas);
    observer.observe(target);
    return () => observer.disconnect();
  }, [frame, gl]);

  useLayoutEffect(() => {
    if (!view) return;
    const { width, height, frame: box } = view;
    const shiftX = width / 2 - (box.x + box.width / 2);
    const shiftY = height / 2 - (box.y + box.height / 2);
    (camera as PerspectiveCamera).setViewOffset(width, height, shiftX, shiftY, width, height);
    invalidate();
  }, [camera, invalidate, view]);

  return view;
}

/**
 * Guilgeltiig ugsraltiin daraalal bolgono: ScrollTrigger yavtsiig (0–1) gargaj, frame burt davhargiin ed angi neg negeeree
 * bairandaa orj, suudal zuuh osch, haalga neegdej, gerel dulaarch, kamer zamaaraa yavna; HTML tailbariig ch idevhjuulne.
 */
function Assembly({ room, palette, track, stage, captions, frame }: Refs & { room: Room; palette: RoomPalette }) {
  const root = useRef<Group>(null);
  const ambient = useRef<AmbientLight>(null);
  const rig = useRef<Rig | null>(null);
  const state = useRef({ progress: 0 });
  const [dimensions, setDimensions] = useState(true);
  const { camera, gl, invalidate, scene } = useThree();
  const view = useView(frame);
  const poses = useMemo(() => (view ? cameraPoses(room, view) : null), [room, view]);

  const lines = useMemo(() => {
    const width = m(room.width);
    const depth = m(room.depth);
    const height = m(room.height);
    const gap = 0.3;
    return [
      { a: [-width / 2, 0, depth / 2] as Vec3, b: [width / 2, 0, depth / 2] as Vec3, offset: [0, 0, gap] as Vec3, label: mm(room.width) },
      { a: [width / 2, 0, -depth / 2] as Vec3, b: [width / 2, 0, depth / 2] as Vec3, offset: [gap, 0, 0] as Vec3, label: mm(room.depth) },
      { a: [width / 2, 0, -depth / 2] as Vec3, b: [width / 2, height, -depth / 2] as Vec3, offset: [gap, 0, 0] as Vec3, label: mm(room.height) },
    ];
  }, [room]);

  useLayoutEffect(() => {
    const model = root.current;
    if (!model) return;
    const parts = (name: string): Part[] =>
      (model.getObjectByName(name)?.children ?? []).map((object) => ({ object, grow: object.userData.grow as Grow }));
    const rigLayers = layers.flatMap((layer): LayerRig[] => {
      const mesh = model.getObjectByName(layer.name);
      if (!(mesh instanceof InstancedMesh)) return [];
      const instances = (mesh.userData.shapes as PieceShape[]).map((shape) => ({
        ...shape,
        axis: [shape.size.x, shape.size.y, shape.size.z].indexOf(Math.max(shape.size.x, shape.size.y, shape.size.z)),
      }));
      return [{ ...layer, mesh, instances, shown: -1 }];
    });
    const ledMesh = model.getObjectByName('led')?.children[0]?.children.find((child): child is Mesh => child instanceof Mesh);
    rig.current = {
      layers: rigLayers,
      parts: Object.fromEntries(['benches', 'heater', 'led', 'front', 'door'].map((name) => [name, parts(name)])),
      hinge: model.getObjectByName('door'),
      led: ledMesh?.material as MeshStandardMaterial | undefined,
    };
    model.traverse((object) => {
      object.visible = true;
    });
    gl.compile(scene, camera);
  }, [camera, gl, room, scene]);

  useLayoutEffect(() => {
    const trackElement = track.current;
    const stageElement = stage.current;
    const items = [...(captions.current?.querySelectorAll('li') ?? [])];
    if (!trackElement || !stageElement) return;

    let active = 0;
    const sync = () => {
      const beat = Math.min(beats.length - 1, Math.floor(state.current.progress * beats.length));
      if (beat !== active) {
        items.forEach((item, i) => {
          item.toggleAttribute('data-active', i === beat);
          item.toggleAttribute('data-past', i < beat);
        });
        active = beat;
        setDimensions(beat === 0);
      }
      invalidate();
    };
    const stickyTop = () => parseFloat(getComputedStyle(stageElement).top);
    const context = gsap.context(() => {
      gsap.to(state.current, {
        progress: 1,
        ease: 'none',
        onUpdate: sync,
        scrollTrigger: {
          trigger: trackElement,
          start: () => `top ${stickyTop()}px`,
          end: () => `bottom ${stickyTop() + stageElement.offsetHeight}px`,
          scrub: 0.4,
          invalidateOnRefresh: true,
        },
      });
    });
    return () => {
      context.revert();
      items.forEach((item, i) => {
        item.toggleAttribute('data-active', i === 0);
        item.removeAttribute('data-past');
      });
    };
  }, [captions, invalidate, stage, track]);

  useFrame(() => {
    const current = rig.current;
    if (!current || !poses) return;
    const progress = state.current.progress;
    const beat = progress * beats.length;
    const local = (id: string) => Math.min(1, Math.max(0, beat - beats.indexOf(id)));
    const grow = (list: Part[], amount: number) => {
      for (const part of list) {
        part.object.scale[part.grow === 'y-down' ? 'y' : part.grow] = Math.max(amount, 1e-4);
        part.object.visible = amount > 0;
      }
    };
    for (const layer of current.layers) {
      const amount = within(local(layer.beat), layer.from, layer.to);
      if (amount !== layer.shown) {
        layer.shown = amount;
        placeLayer(layer, amount);
      }
    }
    const furnish = local('furnish');
    grow(current.parts.benches, within(furnish, 0, 0.35));
    grow(current.parts.heater, within(furnish, 0.3, 0.55));
    grow(current.parts.led, within(furnish, 0.5, 0.7));
    grow(current.parts.front, within(furnish, 0.6, 0.9));
    grow(current.parts.door, within(furnish, 0.7, 1));

    const enter = local('enter');
    if (current.hinge) current.hinge.rotation.y = -0.45 * Math.PI * smooth(within(enter, 0, 0.45));
    const glow = smooth(within(enter, 0.3, 1));
    ambient.current?.color.copy(palette.glass).lerp(palette.lining, glow);
    if (current.led) current.led.emissiveIntensity = 0.5 + 2.5 * glow;

    const pose = poseAt(progress, poses);
    const lens = camera as PerspectiveCamera;
    lens.position.copy(pose.position);
    lens.lookAt(pose.target);
    lens.fov = pose.fov;
    lens.updateProjectionMatrix();
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={1.6} />
      <directionalLight position={[3, 6, 5]} intensity={2} />
      <group ref={root}>
        <SaunaRoom room={room} palette={palette} />
        {lines.map((line, i) => (
          <DimensionLine key={i} {...line} tick={0.06} color={palette.edge} visible={dimensions} />
        ))}
      </group>
    </>
  );
}

type Props = Refs & {
  room: Room;
  onReady: () => void;
};

/**
 * B, C-giin 3D (three.js, GSAP): ugsraltiin tuuh. Tom module tul RoomStory uuniig huudas achaalagdsanii daraa tatna;
 * pixel nygt utsand 1.5 hurtel, frameloop demand, scroll burt Canvas-iin hemjee shalgahgui (resize.scroll false).
 */
export function RoomAssembly({ room, track, stage, captions, frame, onReady }: Props) {
  const palette = useMemo<RoomPalette>(
    () => ({
      shell: cssColor('--color-surface'),
      frame: cssColor('--color-muted'),
      insulation: cssColor('--color-line'),
      foil: cssColor('--color-paper'),
      lining: cssColor('--color-wood'),
      heater: cssColor('--color-ink'),
      glass: cssColor('--color-paper'),
      led: cssColor('--color-accent'),
      edge: cssColor('--color-ink'),
    }),
    [],
  );
  return (
    <Canvas
      flat
      frameloop="demand"
      dpr={[1, maxPixelRatio()]}
      resize={{ scroll: false }}
      camera={{ fov: 30, near: 0.2, far: 50 }}
      onCreated={onReady}
    >
      <Assembly room={room} palette={palette} track={track} stage={stage} captions={captions} frame={frame} />
    </Canvas>
  );
}
