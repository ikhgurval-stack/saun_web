export type Heater = 'electric' | 'wood';

// Millimetres everywhere: drawings and labels print these exact numbers.
export type BarrelSauna = {
  id: string;
  name: string;
  outerDiameter: number;
  // Includes the porch: the staves run past the front wall to roof it.
  length: number;
  staveThickness: number;
  staveWidth: number;
  bandCount: number;
  door: { width: number; height: number; glass: boolean };
  window: { width: number; height: number } | null;
  benchHeights: number[];
  heater: Heater;
  // Height is measured above the top of the barrel.
  chimney: { diameter: number; height: number } | null;
  porchLength: number;
  wood: string;
  example?: boolean;
};

// Rounded so that whole staves close the circle; each stave's real width adapts slightly.
export function staveCount(sauna: BarrelSauna) {
  return Math.round((Math.PI * sauna.outerDiameter) / sauna.staveWidth);
}

export const saunas: BarrelSauna[] = [
  {
    id: 'ts-24',
    name: 'ТС-24',
    outerDiameter: 2000,
    length: 2400,
    staveThickness: 42,
    staveWidth: 90,
    bandCount: 3,
    door: { width: 600, height: 1700, glass: true },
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
    door: { width: 600, height: 1800, glass: true },
    window: { width: 400, height: 300 },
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
    door: { width: 600, height: 1800, glass: true },
    window: { width: 600, height: 300 },
    benchHeights: [450, 900],
    heater: 'wood',
    chimney: { diameter: 115, height: 1200 },
    porchLength: 800,
    wood: 'Хуш',
    example: true,
  },
];
