export type RoomHeater = 'electric' | 'wood';

export type Room = {
  id: string;
  name: string;
  width: number;
  depth: number;
  height: number;
  layers: {
    frame: number;
    insulation: number;
    foil: number;
    airGap: number;
    lining: number;
  };
  batten: { width: number; maxSpacing: number };
  liningBoardWidth: number;
  tiers: { height: number; depth: number }[];
  benchThickness: number;
  heater: {
    type: RoomHeater;
    kw: number;
    width: number;
    depth: number;
    height: number;
    corner: 'front-left' | 'front-right';
    gap: number;
  };
  door: { width: number; height: number; glass: boolean };
  glassThickness: number;
  led: { size: number } | null;
  existingWall: number;
  example?: boolean;
};

export const rooms: Room[] = [
  {
    id: 'corner-2000',
    name: 'Өрөө 2000 × 1800',
    width: 2000,
    depth: 1800,
    height: 2200,
    layers: { frame: 50, insulation: 50, foil: 0.2, airGap: 20, lining: 15 },
    batten: { width: 50, maxSpacing: 600 },
    liningBoardWidth: 96,
    tiers: [
      { height: 900, depth: 600 },
      { height: 450, depth: 450 },
    ],
    benchThickness: 28,
    heater: { type: 'electric', kw: 6, width: 400, depth: 300, height: 700, corner: 'front-left', gap: 100 },
    door: { width: 700, height: 1900, glass: true },
    glassThickness: 8,
    led: { size: 10 },
    existingWall: 150,
    example: true,
  },
];
