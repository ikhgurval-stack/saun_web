import { site } from '@/data/site';

export const nbsp = ' ';

export function mm(value: number) {
  return `${value}${nbsp}${site.units.mm}`;
}

export function size(width: number, height: number) {
  return `${width}${nbsp}×${nbsp}${mm(height)}`;
}

export function pieces(count: number) {
  return `${count}${nbsp}${site.units.pieces}`;
}

export function diameter(value: number) {
  return `Ø${nbsp}${mm(value)}`;
}
