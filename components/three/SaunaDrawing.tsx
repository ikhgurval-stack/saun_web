import { saunas, type Sauna } from '@/data/saunas';
import { saunaLayout } from '@/data/saunaLayout';

// Front and side views, drawn in millimetres. Every model shares one scale, so the drawings
// also compare the sizes of the models. Shown before the 3D model loads, and instead of it
// on devices that cannot render 3D.
const gap = Math.max(...saunas.map((sauna) => sauna.outerDiameter)) / 4;
const width = Math.max(...saunas.map((sauna) => sauna.outerDiameter + gap + sauna.length));
const height = Math.max(...saunas.map((sauna) => saunaLayout(sauna).height));

const hairline = { vectorEffect: 'non-scaling-stroke', strokeWidth: 1 } as const;
// SVG's y axis points down; the layout's points up from the ground.
const up = (mm: number) => -mm;

export function SaunaDrawing({ sauna }: { sauna: Sauna }) {
  const layout = saunaLayout(sauna);
  const { radius, innerRadius, staves, door, chimney, bands } = layout;
  const left = (width - (sauna.outerDiameter + gap + sauna.length)) / 2;
  const front = left + radius;
  const side = left + sauna.outerDiameter + gap;
  const joints = Array.from({ length: staves.count }, (_, i) => staves.first + (i + 0.5) * staves.angle);
  // The chimney leaves the curved roof where the outer surface is above its axis.
  const roofAtChimney = chimney ? radius + Math.sqrt(radius ** 2 - chimney.x ** 2) : 0;

  return (
    <svg
      viewBox={`0 ${-height} ${width} ${height}`}
      aria-hidden="true"
      className="size-full"
      fill="none"
      stroke="currentColor"
    >
      <circle cx={front} cy={up(radius)} r={radius} {...hairline} />
      <circle cx={front} cy={up(radius)} r={innerRadius} {...hairline} />
      {joints.map((angle) => (
        <line
          key={angle}
          x1={front + innerRadius * Math.cos(angle)}
          y1={up(radius + innerRadius * Math.sin(angle))}
          x2={front + radius * Math.cos(angle)}
          y2={up(radius + radius * Math.sin(angle))}
          {...hairline}
        />
      ))}
      <rect x={front + door.x0} y={up(door.y1)} width={door.x1 - door.x0} height={door.y1 - door.y0} {...hairline} />

      {/* Side view, seen from the heater's side with the front end on the right. */}
      <rect x={side} y={up(sauna.outerDiameter)} width={sauna.length} height={sauna.outerDiameter} {...hairline} />
      {joints
        .filter((angle) => Math.cos(angle) < 0)
        .map((angle) => (
          <line
            key={angle}
            x1={side}
            y1={up(radius + radius * Math.sin(angle))}
            x2={side + sauna.length}
            y2={up(radius + radius * Math.sin(angle))}
            {...hairline}
          />
        ))}
      {bands.z.map((z) => (
        <rect
          key={z}
          x={side + z - bands.width / 2}
          y={up(radius + bands.outerRadius)}
          width={bands.width}
          height={2 * bands.outerRadius}
          {...hairline}
        />
      ))}
      {/* The front wall is hidden behind the staves, so it is dashed like a hidden edge. */}
      <line
        x1={side + layout.walls.front.z1}
        y1={up(radius - innerRadius)}
        x2={side + layout.walls.front.z1}
        y2={up(radius + innerRadius)}
        strokeDasharray="4 4"
        {...hairline}
      />

      {chimney && (
        <>
          <rect
            x={front + chimney.x - chimney.diameter / 2}
            y={up(chimney.y1)}
            width={chimney.diameter}
            height={chimney.y1 - roofAtChimney}
            {...hairline}
          />
          <rect
            x={side + chimney.z - chimney.diameter / 2}
            y={up(chimney.y1)}
            width={chimney.diameter}
            height={chimney.y1 - roofAtChimney}
            {...hairline}
          />
        </>
      )}
    </svg>
  );
}
