import type { Room } from './rooms';

export type Box = { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number };
export type Surface = 'back' | 'left' | 'right' | 'ceiling';
export type Piece = { surface: Surface; box: Box };

type Axis = 'x' | 'y' | 'z';

const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): Box => ({ x0, x1, y0, y1, z0, z1 });
const range = (b: Box, axis: Axis): [number, number] =>
  axis === 'x' ? [b.x0, b.x1] : axis === 'y' ? [b.y0, b.y1] : [b.z0, b.z1];
const cut = (b: Box, axis: Axis, from: number, to: number): Box =>
  axis === 'x' ? { ...b, x0: from, x1: to } : axis === 'y' ? { ...b, y0: from, y1: to } : { ...b, z0: from, z1: to };

const axes: Record<Surface, { normal: Axis; outside: 'min' | 'max'; studs: Axis; battens: Axis; boards: Axis }> = {
  back: { normal: 'z', outside: 'min', studs: 'x', battens: 'x', boards: 'y' },
  left: { normal: 'x', outside: 'min', studs: 'z', battens: 'z', boards: 'y' },
  right: { normal: 'x', outside: 'max', studs: 'z', battens: 'z', boards: 'y' },
  ceiling: { normal: 'y', outside: 'max', studs: 'x', battens: 'z', boards: 'x' },
};

/**
 * Dotor saunii buh ed angiin bairlaliig mm-eer tootsoolno (x zuunees baruun, y deesh, z araas urd). Davharga bur gadna
 * hilees dotogsh bairlana; karkasiin bagana, agaariin zainii mod tentsuu zaitai (maxSpacing-aas ihgui), banz taaznaas
 * ehelj hanand deerees doosh orno, suuliin banz uldsen orgondoo taarna. Buteeh bolomjgui ogogdol irvel build zogsono.
 */
export function roomLayout(room: Room) {
  const { width, depth, height, layers, batten } = room;
  const frameFace = layers.frame;
  const foilFace = frameFace + layers.foil;
  const gapFace = foilFace + layers.airGap;
  const total = gapFace + layers.lining;
  const glass = room.glassThickness;
  const board = room.liningBoardWidth;
  const interior = { x0: total, x1: width - total, z0: total, z1: depth - glass, top: height - total };

  const tiers = [...room.tiers].sort((a, b) => b.height - a.height);
  const benches = tiers.map((tier, i) => {
    const z0 = interior.z0 + tiers.slice(0, i).reduce((sum, previous) => sum + previous.depth, 0);
    return box(interior.x0, interior.x1, tier.height - room.benchThickness, tier.height, z0, z0 + tier.depth);
  });

  const door = box(width / 2 - room.door.width / 2, width / 2 + room.door.width / 2, 0, room.door.height, depth - glass, depth);
  const front = [
    box(interior.x0, door.x0, 0, interior.top, depth - glass, depth),
    box(door.x1, interior.x1, 0, interior.top, depth - glass, depth),
    box(door.x0, door.x1, door.y1, interior.top, depth - glass, depth),
  ].filter((panel) => panel.x1 > panel.x0 && panel.y1 > panel.y0);

  const { heater: spec } = room;
  const heaterX0 = spec.corner === 'front-left' ? interior.x0 + spec.gap : interior.x1 - spec.gap - spec.width;
  const heater = box(heaterX0, heaterX0 + spec.width, 0, spec.height, interior.z1 - spec.gap - spec.depth, interior.z1 - spec.gap);

  const ledSize = room.led?.size ?? 0;
  const led = ledSize > 0 ? benches.map((bench) => box(bench.x0, bench.x1, bench.y0 - ledSize, bench.y0, bench.z1 - ledSize, bench.z1)) : [];

  const wall = room.existingWall;
  const shell = [
    box(-wall, width, -wall, 0, -wall, depth),
    box(-wall, width, 0, height, -wall, 0),
    box(-wall, 0, 0, height, 0, depth),
  ];

  const lastBench = benches[benches.length - 1];
  const problems = [
    layers.insulation > layers.frame && 'the insulation is thicker than the frame',
    (batten.width <= 0 || batten.maxSpacing <= batten.width) && 'the batten spacing is not wider than a batten',
    board <= 0 && 'the lining board has no width',
    (interior.x1 <= interior.x0 || interior.z1 <= interior.z0 || interior.top <= 0) && 'the layers leave no room inside',
    (door.x0 < interior.x0 || door.x1 > interior.x1 || door.y1 > interior.top) && 'the door does not fit in the glass front',
    benches.some((bench) => bench.y0 < 0 || bench.y1 > interior.top) && 'a bench does not fit in the height',
    lastBench && lastBench.z1 > heater.z0 && 'the benches reach the heater',
    (heater.x0 < interior.x0 || heater.x1 > interior.x1 || heater.y1 > interior.top) && 'the heater does not fit inside',
    heater.x1 > door.x0 && heater.x0 < door.x1 && 'the heater stands in the doorway',
  ].filter(Boolean);
  if (problems.length > 0) {
    throw new Error(`${room.name}: ${problems.join('; ')}`);
  }

  const zone = (a: number, b: number): Piece[] => [
    { surface: 'back', box: box(a, width - a, 0, height - a, a, b) },
    { surface: 'left', box: box(a, b, 0, height - a, b, depth) },
    { surface: 'right', box: box(width - b, width - a, 0, height - a, b, depth) },
    { surface: 'ceiling', box: box(b, width - b, height - b, height - a, b, depth) },
  ];
  const spread = (from: number, to: number) => {
    const run = to - from - batten.width;
    const bays = Math.max(1, Math.ceil(run / batten.maxSpacing - 1e-9));
    return Array.from({ length: bays + 1 }, (_, i) => from + (run * i) / bays);
  };
  const strip = ({ surface, box: b }: Piece, axis: Axis, at: number): Piece => ({
    surface,
    box: cut(b, axis, at, at + batten.width),
  });

  const gaps = zone(foilFace, gapFace);
  const studs: Piece[] = [];
  const insulation: Piece[] = [];
  const battens: Piece[] = [];
  zone(0, frameFace).forEach((frame, i) => {
    const { normal, outside, studs: along, battens: across } = axes[frame.surface];
    const starts = spread(...range(frame.box, along));
    const [n0, n1] = range(frame.box, normal);
    const [i0, i1] = outside === 'min' ? [n0, n0 + layers.insulation] : [n1 - layers.insulation, n1];
    starts.forEach((at, k) => {
      studs.push(strip(frame, along, at));
      if (k > 0) {
        const bay = cut(frame.box, along, starts[k - 1] + batten.width, at);
        insulation.push({ surface: frame.surface, box: cut(bay, normal, i0, i1) });
      }
    });
    const gap = gaps[i];
    const [g0, g1] = range(gap.box, across);
    const rails = across === along ? [g0, ...starts.slice(1, -1), g1 - batten.width] : spread(g0, g1);
    rails.forEach((at) => battens.push(strip(gap, across, at)));
  });

  const liningZone: Piece[] = [
    { surface: 'ceiling', box: box(gapFace, width - gapFace, height - total, height - gapFace, gapFace, depth) },
    { surface: 'back', box: box(gapFace, width - gapFace, 0, height - total, gapFace, total) },
    { surface: 'left', box: box(gapFace, total, 0, height - total, total, depth) },
    { surface: 'right', box: box(width - total, width - gapFace, 0, height - total, total, depth) },
  ];
  const boards = liningZone.flatMap(({ surface, box: b }) => {
    const axis = axes[surface].boards;
    const [from, to] = range(b, axis);
    const fromTop = axis === 'y';
    return Array.from({ length: Math.ceil((to - from) / board - 1e-9) }, (_, k): Piece => {
      const near = k * board;
      const far = Math.min(to - from, near + board);
      return { surface, box: fromTop ? cut(b, axis, to - far, to - near) : cut(b, axis, from + near, from + far) };
    });
  });

  return {
    interior,
    shell,
    frame: studs,
    insulation,
    foil: zone(frameFace, foilFace),
    battens,
    boards,
    benches,
    heater,
    led,
    front,
    door,
  };
}
