import { construction, staveCount, type Sauna } from './saunas';

type Rect = { x0: number; x1: number; y0: number; y1: number };

// Every part of a barrel sauna in millimetres, derived only from its parameters, so that the
// 3D model, the drawings and the dimension lines can never disagree.
// Axes: x across the barrel (0 on its axis, negative on the left when facing the door),
// y up (0 on the ground under the barrel), z along it (0 at the back end, length at the front end).
export function saunaLayout(sauna: Sauna) {
  const { floorHeight, benchDepth, benchThickness, heaterGap } = construction;
  const radius = sauna.outerDiameter / 2;
  const innerRadius = radius - sauna.staveThickness;
  // The end walls and the floor are made of the same boards as the staves.
  const board = sauna.staveThickness;

  const insideWidth = (y: number) => 2 * Math.sqrt(Math.max(0, innerRadius ** 2 - (y - radius) ** 2));
  const inside = (x: number, y: number) => x ** 2 + (y - radius) ** 2 <= innerRadius ** 2;
  const cornersInside = (rect: Rect) =>
    [rect.x0, rect.x1].every((x) => inside(x, rect.y0) && inside(x, rect.y1));

  const count = staveCount(sauna);
  const staves = {
    count,
    angle: (2 * Math.PI) / count,
    // The first stave is centred under the barrel, which keeps every model symmetric.
    first: -Math.PI / 2,
  };

  const frontWallOuter = sauna.length - sauna.porchLength;
  const walls = {
    back: { z0: 0, z1: board },
    front: { z0: frontWallOuter - board, z1: frontWallOuter },
  };
  const interior = { z0: board, z1: frontWallOuter - board };

  const floor = {
    top: floorHeight,
    bottom: floorHeight - board,
    width: insideWidth(floorHeight - board),
  };

  const door: Rect = {
    x0: -sauna.door.width / 2,
    x1: sauna.door.width / 2,
    y0: floorHeight,
    y1: floorHeight + sauna.door.height,
  };

  const backWindow: Rect | null = sauna.window && {
    x0: -sauna.window.width / 2,
    x1: sauna.window.width / 2,
    y0: floorHeight + sauna.window.sill,
    y1: floorHeight + sauna.window.sill + sauna.window.height,
  };

  // The highest bench stands against the back wall, each lower one in front of it.
  const benches = [...sauna.benchHeights]
    .sort((a, b) => b - a)
    .map((height, i) => {
      const top = floorHeight + height;
      const bottom = top - benchThickness;
      return {
        top,
        bottom,
        z0: interior.z0 + i * benchDepth,
        z1: interior.z0 + (i + 1) * benchDepth,
        width: Math.min(insideWidth(top), insideWidth(bottom)),
      };
    });

  const bands = {
    width: construction.bandWidth,
    outerRadius: radius + construction.bandThickness,
    z: Array.from({ length: sauna.bandCount }, (_, i) => ((i + 0.5) * sauna.length) / sauna.bandCount),
  };

  // The heater stands on the floor beside the door, against the front wall.
  const heaterSize = construction.heaters[sauna.heater];
  const heater = {
    x0: door.x0 - heaterGap - heaterSize.width,
    x1: door.x0 - heaterGap,
    y0: floorHeight,
    y1: floorHeight + heaterSize.height,
    z0: interior.z1 - heaterGap - heaterSize.depth,
    z1: interior.z1 - heaterGap,
  };

  const chimney = sauna.chimney && {
    x: (heater.x0 + heater.x1) / 2,
    z: (heater.z0 + heater.z1) / 2,
    diameter: sauna.chimney.diameter,
    y0: heater.y1,
    y1: 2 * radius + sauna.chimney.height,
  };

  // Wrong proportions are the biggest risk of this project, so data that cannot be built
  // stops the build instead of being drawn.
  const problems = [
    interior.z1 <= interior.z0 && 'the porch leaves no room inside',
    floor.width === 0 && 'the floor is below the staves',
    !cornersInside(door) && 'the door does not fit in the front wall',
    backWindow && !cornersInside(backWindow) && 'the window does not fit in the back wall',
    benches.some((bench) => bench.width === 0) && 'a bench is higher than the inside of the barrel',
    !cornersInside(heater) && 'the heater does not fit beside the door',
    benches.length > 0 && benches[benches.length - 1].z1 > heater.z0 && 'the benches reach the heater',
  ].filter(Boolean);
  if (problems.length > 0) {
    throw new Error(`${sauna.name}: ${problems.join('; ')}`);
  }

  return {
    radius,
    innerRadius,
    board,
    height: chimney ? chimney.y1 : 2 * radius,
    staves,
    walls,
    interior,
    floor,
    door,
    glassDoor: sauna.door.glass,
    window: backWindow,
    glassThickness: construction.glassThickness,
    benches,
    bands,
    heater,
    chimney,
  };
}
