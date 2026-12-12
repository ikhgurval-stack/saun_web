'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Sauna } from '@/data/saunas';
import { site } from '@/data/site';
import { canRender3D } from './webgl';

const SaunaScene = dynamic(() => import('./SaunaScene').then((module) => module.SaunaScene), { ssr: false });

type Props = {
  sauna: Sauna;
  children: ReactNode;
};

/**
 * B-giin zagvariin kartand 3D-g lazy achaalna: ehleed tehnikiin zurag (children), kart delgetsend oirtoh ued
 * 3D-iin kodiig tataj, ehnii frame belen bolmogts zoolon shiljine. 3D bolomjgui bol zurag uldene.
 */
export function ModelViewer({ sauna, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = box.current;
    if (!element || !canRender3D()) return;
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
