export type Heater = 'electric' | 'wood';

export type Sauna = {
  id: string;
  name: string;
  outerDiameter: number;
  length: number;
  staveThickness: number;
  staveWidth: number;
  bandCount: number;
  door: { width: number; height: number; glass: boolean };
  window: { width: number; height: number; sill: number } | null;
  benchHeights: number[];
  heater: Heater;
  chimney: { diameter: number; height: number } | null;
  porchLength: number;
  wood: string;
  example?: boolean;
};

export type Construction = {
  floorHeight: number;
  benchDepth: number;
  benchThickness: number;
  bandWidth: number;
  bandThickness: number;
  glassThickness: number;
  heaterGap: number;
  heaters: Record<Heater, { width: number; depth: number; height: number }>;
  example?: boolean;
};

/**
 * Torhnii toirgiig buten haah banznii too: round(π · D / banznii orgon).
 * Booronhiildog tul banz buriin bodit orgon baga zereg oorchlogdono.
 */
export function staveCount(sauna: Sauna) {
  return Math.round((Math.PI * sauna.outerDiameter) / sauna.staveWidth);
}

export const construction: Construction = {
  floorHeight: 350,
  benchDepth: 500,
  benchThickness: 28,
  bandWidth: 40,
  bandThickness: 2,
  glassThickness: 8,
  heaterGap: 50,
  heaters: {
    electric: { width: 300, depth: 200, height: 500 },
    wood: { width: 350, depth: 450, height: 650 },
  },
  example: true,
};

export const saunas: Sauna[] = [
  {
    id: 'ts-24',
    name: 'ТС-24',
    outerDiameter: 2000,
    length: 2400,
    staveThickness: 42,
    staveWidth: 90,
    bandCount: 3,
    door: { width: 600, height: 1500, glass: true },
    window: null,
    benchHeights: [400, 800],
    heater: 'electric',
    chimney: null,
    porchLength: 0,
    wood: 'Хуш',
    example: true,
  },
  {
    id: 'ts-30',
    name: 'ТС-30',
    outerDiameter: 2200,
    length: 3000,
    staveThickness: 42,
    staveWidth: 90,
    bandCount: 3,
    door: { width: 600, height: 1700, glass: true },
    window: { width: 400, height: 300, sill: 1000 },
    benchHeights: [450, 900],
    heater: 'wood',
    chimney: { diameter: 115, height: 1200 },
    porchLength: 600,
    wood: 'Хуш',
    example: true,
  },
  {
    id: 'ts-40',
    name: 'ТС-40',
    outerDiameter: 2200,
    length: 4000,
    staveThickness: 42,
    staveWidth: 90,
    bandCount: 4,
    door: { width: 600, height: 1700, glass: true },
    window: { width: 600, height: 300, sill: 1000 },
    benchHeights: [450, 900],
    heater: 'wood',
    chimney: { diameter: 115, height: 1200 },
    porchLength: 800,
    wood: 'Хуш',
    example: true,
  },
];
