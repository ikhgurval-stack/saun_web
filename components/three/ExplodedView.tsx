'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Sauna } from '@/data/saunas';
import { site } from '@/data/site';
import { canRender3D } from './webgl';

const ExplodedSauna = dynamic(() => import('./ExplodedSauna').then((module) => module.ExplodedSauna), { ssr: false });

const stageHeight = 'calc(100svh - 4rem)';
const scrollPerStep = 50;
const steps = Object.keys(site.layers).length + 1;

type Props = {
  sauna: Sauna;
  legend: ReactNode;
  children: ReactNode;
};

/**
 * A-giin nuurnii zadrah uzegdel: urt zam dotor sticky stage tul huudas engiineer guilgegdene (scroll-jacking bish).
 * 3D-g huudas achaalagdaad hotoch sul bolson ued tatna; reduced motion, WebGL-gui ued zam boginosoj zurag uldene.
 */
export function ExplodedView({ sauna, legend, children }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const legendBox = useRef<HTMLDivElement>(null);
  const [capable, setCapable] = useState(true);
  const [animate, setAnimate] = useState(false);
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!canRender3D()) {
      setCapable(false);
      return;
    }
    setAnimate(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const whenIdle = () =>
      'requestIdleCallback' in window ? window.requestIdleCallback(() => setLoad(true)) : setTimeout(() => setLoad(true));
    if (document.readyState === 'complete') {
      whenIdle();
      return;
    }
    window.addEventListener('load', whenIdle, { once: true });
    return () => window.removeEventListener('load', whenIdle);
  }, []);

  return (
    <div
      ref={track}
      className={capable ? 'h-(--track) motion-reduce:h-auto' : ''}
      style={{ '--track': `calc(${stageHeight} + ${steps * scrollPerStep}svh)` } as CSSProperties}
    >
      <div ref={stage} className="sticky top-0 flex flex-col md:top-16 md:grid-site" style={{ height: stageHeight }}>
        <div className="relative min-h-0 flex-1 md:order-2 md:col-span-8">
          <div
            className={`absolute inset-0 p-6 text-muted transition-opacity duration-700 motion-reduce:transition-none ${ready ? 'opacity-0' : ''}`}
          >
            {children}
          </div>
          {load && (
            <div
              className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${ready ? '' : 'opacity-0'}`}
            >
              <ExplodedSauna
                sauna={sauna}
                animate={animate}
                onReady={() => setReady(true)}
                track={track}
                stage={stage}
                legend={legendBox}
              />
            </div>
          )}
        </div>
        <div ref={legendBox} className="py-6 md:order-1 md:col-span-4 md:self-center md:py-0">
          {legend}
        </div>
      </div>
    </div>
  );
}
