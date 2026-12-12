let capable: boolean | undefined;

/**
 * Tohooromj 3D-g GPU-eer zurj chadah esehiig shalgana. Programmaar zurdag sul tohooromj "major performance caveat"
 * gej medeeldeg tul tend 3D-iin orond zurag uldene. Shalgah burt WebGL context uusdeg tul hariug neg udaa hadgalna.
 */
export function canRender3D() {
  if (capable === undefined) {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    capable = gl !== null;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return capable;
}

/**
 * Pixel nygtiin deed hyzgaar: utsand 1.5, computer-t 2. Utsan deer frame-iin hurdiig hamgaalna.
 */
export function maxPixelRatio() {
  return window.matchMedia('(pointer: coarse)').matches ? 1.5 : 2;
}
