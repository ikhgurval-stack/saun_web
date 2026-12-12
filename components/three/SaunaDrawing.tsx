import { saunas, type Sauna } from '@/data/saunas';
import { saunaLayout } from '@/data/saunaLayout';

const gap = Math.max(...saunas.map((sauna) => sauna.outerDiameter)) / 4;
const width = Math.max(...saunas.map((sauna) => sauna.outerDiameter + gap + sauna.length));
const height = Math.max(...saunas.map((sauna) => saunaLayout(sauna).height));

const hairline = { vectorEffect: 'non-scaling-stroke', strokeWidth: 1 } as const;
const up = (mm: number) => -mm;

/**
 * Saunag urd, hajuu talaas ni harsan tehnikiin zurag (SVG, mm); buh zagvar neg masshtabtai tul hemjeeg ni haritsuulna.
 * 3D-ees omno poster, 3D bolomjgui ued tuunii orond haragdana; hajuu talaas haragdahgui urd hana tasarhai shugamtai.
 */
export function SaunaDrawing({ sauna }: { sauna: Sauna }) {
  const layout = saunaLayout(sauna);
  const { radius, innerRadius, staves, door, chimney, bands } = layout;
  const left = (width - (sauna.outerDiameter + gap + sauna.length)) / 2;
  const front = left + radius;
  const side = left + sauna.outerDiameter + gap;
  const joints = Array.from({ length: staves.count }, (_, i) => staves.first + (i + 0.5) * staves.angle);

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
            height={chimney.y1 - chimney.roofOuter}
            {...hairline}
          />
          <rect
            x={side + chimney.z - chimney.diameter / 2}
            y={up(chimney.y1)}
            width={chimney.diameter}
            height={chimney.y1 - chimney.roofOuter}
            {...hairline}
          />
        </>
      )}
    </svg>
  );
}
