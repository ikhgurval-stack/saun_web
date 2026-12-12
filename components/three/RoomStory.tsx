'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ExampleTag } from '@/components/ui/ExampleTag';
import { SkipButton } from '@/components/ui/SkipButton';
import type { Room } from '@/data/rooms';
import { canRender3D } from './webgl';

const RoomAssembly = dynamic(() => import('./RoomAssembly').then((module) => module.RoomAssembly), { ssr: false });

const stageHeight = 'calc(100svh - 4rem)';
const scrollPerBeat = 60;

type Caption = { title: string; text: string };

type Props = {
  room: Room;
  captions: Caption[];
  skipTo: string;
  children: ReactNode;
};

/**
 * C-giin 3D ugsraltiin tuuh: urt zam dotor sticky stage (svh ondortei), tailbar ni HTML bogood canvas-aas tusdaa.
 * 3D-g huudas achaalagdaad hotoch sul bolson ued tatna; WebGL-gui, sul tohooromj, reduced motion ued 3D-gui, engiin
 * guilgeltei jagsaalt haragdana.
 */
export function RoomStory({ room, captions, skipTo, children }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [still, setStill] = useState(false);
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!canRender3D() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStill(true);
      return;
    }
    const start = () =>
      'requestIdleCallback' in window ? window.requestIdleCallback(() => setLoad(true)) : setTimeout(() => setLoad(true));
    if (document.readyState === 'complete') {
      start();
      return;
    }
    window.addEventListener('load', start, { once: true });
    return () => window.removeEventListener('load', start);
  }, []);

  const heading = (
    <div className="flex items-baseline justify-between gap-4">
      <p className="type-label text-muted">{room.name}</p>
      {room.example && <ExampleTag />}
    </div>
  );

  if (still) {
    return (
      <div>
        <div className="relative aspect-4/3 p-6 text-muted md:aspect-16/9">{children}</div>
        <div className="mt-8">
          {heading}
          <ol className="grid-site mt-4 gap-y-6">
            {captions.map((caption) => (
              <li key={caption.title} className="col-span-4 border-t border-line pt-4 md:col-span-6 lg:col-span-4">
                <p className="type-story-title">{caption.title}</p>
                <p className="type-story mt-2 text-muted">{caption.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    );
  }

  return (
    <div ref={track} style={{ height: `calc(${stageHeight} + ${captions.length * scrollPerBeat}svh)` }}>
      <div ref={stage} className="sticky top-0 flex flex-col md:top-16 md:grid-site" style={{ height: stageHeight }}>
        <div className="relative min-h-0 flex-1 md:order-2 md:col-span-8">
          <div className={`absolute inset-0 p-6 text-muted transition-opacity duration-700 ${ready ? 'opacity-0' : ''}`}>
            {children}
          </div>
          {load && (
            <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? '' : 'opacity-0'}`}>
              <RoomAssembly room={room} track={track} stage={stage} captions={list} onReady={() => setReady(true)} />
            </div>
          )}
          <div className="absolute top-0 right-0 p-2">
            <SkipButton href={`#${skipTo}`} />
          </div>
        </div>
        <div className="py-6 md:order-1 md:col-span-4 md:self-center md:py-0">
          {heading}
          <ol ref={list} className="mt-4 grid md:block">
            {captions.map((caption, i) => (
              <li
                key={caption.title}
                data-active={i === 0 ? '' : undefined}
                className="col-start-1 row-start-1 opacity-0 transition-opacity duration-300 data-active:opacity-100 md:border-t md:border-line md:py-4 md:opacity-30 md:data-active:opacity-100"
              >
                <p className="type-story-title">{caption.title}</p>
                <p className="type-story mt-2 text-muted">{caption.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
