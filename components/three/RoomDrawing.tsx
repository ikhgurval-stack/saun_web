import type { Room } from '@/data/rooms';

type Point = [number, number, number];

const hairline = { vectorEffect: 'non-scaling-stroke', strokeWidth: 1 } as const;
const project = ([x, y, z]: Point): [number, number] => [(x - z) * Math.cos(Math.PI / 6), (x + z) / 2 - y];

/**
 * Hooson oroonii buland isometric zurag (SVG, mm): shal, ariin ba zuun hana, saunii ireeduin hil tasarhai shugamaar.
 * 3D achaalagdahaas omno poster, 3D bolomjgui ued tuunii orond haragdana; ogogdloos zurdag tul hemjee yg taarna.
 */
export function RoomDrawing({ room }: { room: Room }) {
  const { width, depth, height } = room;
  const points = (list: Point[]) => list.map((point) => project(point).join(',')).join(' ');
  const corners: Point[] = [
    [0, 0, 0], [width, 0, 0], [width, 0, depth], [0, 0, depth],
    [0, height, 0], [width, height, 0], [width, height, depth], [0, height, depth],
  ];
  const xs = corners.map((corner) => project(corner)[0]);
  const ys = corners.map((corner) => project(corner)[1]);
  const pad = Math.max(width, depth, height) / 20;
  const viewBox = [
    Math.min(...xs) - pad,
    Math.min(...ys) - pad,
    Math.max(...xs) - Math.min(...xs) + 2 * pad,
    Math.max(...ys) - Math.min(...ys) + 2 * pad,
  ].join(' ');

  return (
    <svg viewBox={viewBox} aria-hidden="true" className="size-full" fill="none" stroke="currentColor">
      <polygon points={points([[0, 0, 0], [width, 0, 0], [width, 0, depth], [0, 0, depth]])} {...hairline} />
      <polygon points={points([[0, 0, 0], [width, 0, 0], [width, height, 0], [0, height, 0]])} {...hairline} />
      <polygon points={points([[0, 0, 0], [0, 0, depth], [0, height, depth], [0, height, 0]])} {...hairline} />
      <polyline
        points={points([[width, 0, 0], [width, height, 0], [width, height, depth], [0, height, depth]])}
        strokeDasharray="4 4"
        {...hairline}
      />
      <polyline points={points([[width, 0, depth], [width, height, depth]])} strokeDasharray="4 4" {...hairline} />
    </svg>
  );
}
