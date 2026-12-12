import { Color } from 'three';

/**
 * 3D-iin ongiig saitiin CSS huvisagchaas (globals.css) unshina, tiimees palitr neg l gazar todorhoilogdono.
 */
export function cssColor(name: string) {
  return new Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim());
}
