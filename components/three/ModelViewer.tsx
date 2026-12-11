'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Sauna } from '@/data/saunas';
import { site } from '@/data/site';

const SaunaScene = dynamic(() => import('./SaunaScene').then((module) => module.SaunaScene), { ssr: false });

// Devices that would render WebGL in software report a "major performance caveat";
// they keep the drawing instead of the 3D model.
let capable: boolean | undefined;
function canRender3D() {
  if (capable === undefined) {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    capable = gl !== null;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return capable;
}

type Props = {
  sauna: Sauna;
  // The drawing shown until the 3D model is ready, and instead of it where 3D is not possible.
  children: ReactNode;
};

export function ModelViewer({ sauna, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = box.current;
    if (!element || !canRender3D()) return;
    // Starts loading shortly before the viewer scrolls into view, never with the first screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '400px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className="relative aspect-4/3 bg-surface">
      <div
        className={`absolute inset-0 p-6 text-muted transition-opacity duration-700 motion-reduce:transition-none ${ready ? 'opacity-0' : ''}`}
      >
        {children}
      </div>
      {load && (
        <div
          className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${ready ? '' : 'opacity-0'}`}
        >
          <SaunaScene sauna={sauna} onReady={() => setReady(true)} />
        </div>
      )}
      {ready && (
        <p className="type-label pointer-events-none absolute bottom-2 left-2 text-muted">{site.labels.rotate}</p>
      )}
    </div>
  );
}
