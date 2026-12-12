'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { MathUtils, Mesh, Vector3, type AmbientLight, type Group, type MeshStandardMaterial, type Object3D, type PerspectiveCamera } from 'three';
import { mm } from '@/components/ui/format';
import type { Room } from '@/data/rooms';
import { roomLayout, type Surface } from '@/data/roomLayout';
import { site } from '@/data/site';
import { cssColor } from './colors';
import { DimensionLine } from './DimensionLine';
import { SaunaRoom, type Grow, type RoomPalette } from './SaunaRoom';
import { maxPixelRatio } from './webgl';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

type Vec3 = [number, number, number];
type Pose = { position: Vector3; target: Vector3; fov: number };
type Part = { object: Object3D; grow: Grow; surface?: Surface };
type Rig = { parts: Record<string, Part[]>; hinge?: Object3D; led?: MeshStandardMaterial };

const m = (mm: number) => mm / 1000;
const beats = site.story.beats.map((beat) => beat.id);
const smooth = (t: number) => t * t * (3 - 2 * t);
const within = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));
const mix = (a: Pose, b: Pose, t: number): Pose => ({
  position: a.position.clone().lerp(b.position, t),
  target: a.target.clone().lerp(b.target, t),
  fov: a.fov + (b.fov - a.fov) * t,
});

const build: Record<Surface, [number, number]> = { back: [0, 0.45], left: [0.15, 0.6], right: [0.3, 0.75], ceiling: [0.55, 1] };
const lining: Record<Surface, [number, number]> = { ceiling: [0, 0.4], back: [0.3, 0.7], left: [0.45, 0.85], right: [0.6, 1] };

/**
 * Kameriin zam: alham bur deerh bairlal, harah tseg, fov. Bosoo (utas) bolon hevtee (computer) delgetsend tusdaa
 * zamtai; zai ni oroo buten bagtahaar delgetsiin haritsaanaas bodogdono, suuliin hoyor tseg ni haalganii omno ba dotor.
 */
function cameraPoses(room: Room, aspect: number): Pose[] {
  const layout = roomLayout(room);
  const width = m(room.width);
  const depth = m(room.depth);
  const height = m(room.height);
  const portrait = aspect < 1;
  const fov = portrait ? 40 : 30;
  const half = MathUtils.degToRad(fov / 2);
  const fit = Math.min(half, Math.atan(Math.tan(half) * aspect));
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
};

/**
 * Guilgeltiig ugsraltiin daraalal bolgono: ScrollTrigger yavtsiig (0–1) gargaj, frame burt davharga bur gadarguu
 * buriin daraallaar osch, haalga neegdej, gerel dulaarch, kamer zamaaraa yavna; HTML tailbariig ch end idevhjuulne.
 */
function Assembly({ room, palette, track, stage, captions }: Refs & { room: Room; palette: RoomPalette }) {
  const root = useRef<Group>(null);
  const ambient = useRef<AmbientLight>(null);
  const rig = useRef<Rig | null>(null);
  const state = useRef({ progress: 0 });
  const [dimensions, setDimensions] = useState(true);
  const { camera, gl, invalidate, scene, size } = useThree();
  const poses = useMemo(() => cameraPoses(room, size.width / size.height), [room, size.width, size.height]);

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
      (model.getObjectByName(name)?.children ?? []).map((object) => ({
        object,
        grow: object.userData.grow as Grow,
        surface: object.userData.surface as Surface | undefined,
      }));
    const ledMesh = model.getObjectByName('led')?.children[0]?.children.find((child): child is Mesh => child instanceof Mesh);
    rig.current = {
      parts: Object.fromEntries(
        ['frame', 'foil', 'lining', 'benches', 'heater', 'led', 'front', 'door'].map((name) => [name, parts(name)]),
      ),
      hinge: model.getObjectByName('door'),
      led: ledMesh?.material as MeshStandardMaterial | undefined,
    };
    model.traverse((object) => {
      object.visible = true;
    });
    gl.compile(scene, camera);
  }, [camera, gl, scene]);

  useLayoutEffect(() => {
    const trackElement = track.current;
    const stageElement = stage.current;
    const items = [...(captions.current?.querySelectorAll('li') ?? [])];
    if (!trackElement || !stageElement) return;

    let active = 0;
    const sync = () => {
      const beat = Math.min(beats.length - 1, Math.floor(state.current.progress * beats.length));
      if (beat !== active) {
        items[active]?.removeAttribute('data-active');
        items[beat]?.setAttribute('data-active', '');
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
      items.forEach((item, i) => item.toggleAttribute('data-active', i === 0));
    };
  }, [captions, invalidate, stage, track]);

  useFrame(() => {
    const current = rig.current;
    if (!current) return;
    const progress = state.current.progress;
    const beat = progress * beats.length;
    const local = (id: string) => Math.min(1, Math.max(0, beat - beats.indexOf(id)));
    const grow = (list: Part[], amount: number) => {
      for (const part of list) {
        part.object.scale[part.grow === 'y-down' ? 'y' : part.grow] = Math.max(amount, 1e-4);
        part.object.visible = amount > 0;
      }
    };
    const growBySurface = (list: Part[], amount: number, ranges: Record<Surface, [number, number]>) => {
      for (const part of list) {
        const [from, to] = ranges[part.surface ?? 'back'];
        grow([part], within(amount, from, to));
      }
    };

    growBySurface(current.parts.frame, local('frame'), build);
    growBySurface(current.parts.foil, local('foil'), build);
    growBySurface(current.parts.lining, local('lining'), lining);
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
 * C-giin 3D (three.js, GSAP): ugsraltiin tuuh. Tom module tul RoomStory uuniig huudas achaalagdsanii daraa tatna;
 * pixel nygt utsand 1.5 hurtel, frameloop demand, scroll burt Canvas-iin hemjee shalgahgui (resize.scroll false).
 */
export function RoomAssembly({ room, track, stage, captions, onReady }: Props) {
  const palette = useMemo<RoomPalette>(
    () => ({
      shell: cssColor('--color-surface'),
      frame: cssColor('--color-muted'),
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
      camera={{ fov: 30, near: 0.05, far: 100 }}
      onCreated={onReady}
    >
      <Assembly room={room} palette={palette} track={track} stage={stage} captions={captions} />
    </Canvas>
  );
}
