import type { Room } from './rooms';

export type Box = { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number };
export type Surface = 'back' | 'left' | 'right' | 'ceiling';
export type Slab = { surface: Surface; box: Box };

const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): Box => ({ x0, x1, y0, y1, z0, z1 });

/**
 * Dotor saunii buh ed angiin bairlaliig mm-eer tootsoolno (x zuunees baruun, y deesh, z araas urd). Davharga bur
 * gadna hilees dotogsh "songino" shig bairlana; banznii too = gadarguugiin urt ÷ banznii orgon (deesh booronhiilno).
 * Buteeh bolomjgui ogogdol irvel build zogsono.
 */
export function roomLayout(room: Room) {
  const { width, depth, height, layers } = room;
  const frame = layers.frame;
  const foil = frame + layers.foil;
  const airGap = foil + layers.airGap;
  const total = airGap + layers.lining;
  const glass = room.glassThickness;

  const zone = (a: number, b: number): Slab[] => [
    { surface: 'back', box: box(a, width - a, 0, height - a, a, b) },
    { surface: 'left', box: box(a, b, 0, height - a, b, depth) },
    { surface: 'right', box: box(width - b, width - a, 0, height - a, b, depth) },
    { surface: 'ceiling', box: box(b, width - b, height - b, height - a, b, depth) },
  ];

  const interior = { x0: total, x1: width - total, z0: total, z1: depth - glass, top: height - total };
  const boardsAcross = (length: number) => Math.ceil(length / room.liningBoardWidth);
  const boards = { ceiling: boardsAcross(interior.x1 - interior.x0), wall: boardsAcross(interior.top) };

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

  return {
    interior,
    shell,
    frame: zone(0, frame),
    foil: zone(frame, foil),
    lining: zone(airGap, total),
    boards,
    boardCount: boards.ceiling + 3 * boards.wall,
    benches,
    heater,
    led,
    front,
    door,
  };
}
