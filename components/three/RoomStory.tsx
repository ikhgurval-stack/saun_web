'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Container } from '@/components/ui/Container';
import { ExampleTag } from '@/components/ui/ExampleTag';
import { PhotoPlaceholder } from '@/components/ui/PhotoPlaceholder';
import { SkipButton } from '@/components/ui/SkipButton';
import type { Room } from '@/data/rooms';
import { canRender3D } from './webgl';

const RoomAssembly = dynamic(() => import('./RoomAssembly').then((module) => module.RoomAssembly), { ssr: false });

const stageHeight = 'calc(100svh - 4rem)';
const scrollPerBeat = 60;

type Caption = { title: string; text: string; photo?: string };

type Props = {
  variant: 'b' | 'c';
  room: Room;
  captions: Caption[];
  skipTo: string;
  children: ReactNode;
};

function CaptionText({ caption, example = false }: { caption: Caption; example?: boolean }) {
  return (
    <>
      <div className="flex items-baseline justify-between gap-2">
        <p className="type-story-title">{caption.title}</p>
        {example && <ExampleTag />}
      </div>
      <p className="type-story mt-2 text-muted">{caption.text}</p>
    </>
  );
}

function StoryPhoto({ caption }: { caption: Caption }) {
  return (
    <div className="relative aspect-4/3 bg-wood">
      {caption.photo ? (
        <Image src={caption.photo} alt={caption.title} fill sizes="(min-width: 48rem) 33vw, 40vw" className="object-cover" />
      ) : (
        <PhotoPlaceholder />
      )}
    </div>
  );
}

/**
 * 3D ugsraltiin tuuh: urt zam dotor sticky stage (svh ondortei), tailbar HTML. C: 3D ba tailbar zeregtsene; B: 3D
 * delgets duuren, shat bur zurag tailbartai kart, oroog kartand halhlagdahgui hesegt (frame) kadrlana. 3D-g huudas
 * achaalagdaad hotoch sul bolson ued tatna; WebGL-gui, sul tohooromj, reduced motion ued 3D-gui engiin jagsaalt.
 */
export function RoomStory({ variant, room, captions, skipTo, children }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const frame = useRef<HTMLDivElement>(null);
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
  const poster = (
    <div className={`absolute inset-0 p-6 text-muted transition-opacity duration-700 ${ready ? 'opacity-0' : ''}`}>
      {children}
    </div>
  );
  const assembly = load && (
    <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? '' : 'opacity-0'}`}>
      <RoomAssembly
        room={room}
        track={track}
        stage={stage}
        captions={list}
        frame={variant === 'b' ? frame : undefined}
        onReady={() => setReady(true)}
      />
    </div>
  );
  const skip = (
    <div className="absolute top-0 right-0 p-2">
      <SkipButton href={`#${skipTo}`} />
    </div>
  );
  const trackHeight = `calc(${stageHeight} + ${captions.length * scrollPerBeat}svh)`;

  if (still && variant === 'b') {
    return (
      <Container>
        <div className="relative aspect-4/3 p-6 text-muted md:aspect-16/9">{children}</div>
        <ol className="grid-site mt-8 gap-y-8">
          {captions.map((caption) => (
            <li key={caption.title} className="col-span-4 md:col-span-6 lg:col-span-4">
              <StoryPhoto caption={caption} />
              <div className="mt-4">
                <CaptionText caption={caption} example={room.example} />
              </div>
            </li>
          ))}
        </ol>
      </Container>
    );
  }

  if (still) {
    return (
      <div>
        <div className="relative aspect-4/3 p-6 text-muted md:aspect-16/9">{children}</div>
        <div className="mt-8">
          {heading}
          <ol className="grid-site mt-4 gap-y-6">
            {captions.map((caption) => (
              <li key={caption.title} className="col-span-4 border-t border-line pt-4 md:col-span-6 lg:col-span-4">
                <CaptionText caption={caption} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    );
  }

  if (variant === 'b') {
    return (
      <div ref={track} style={{ height: trackHeight }}>
        <div ref={stage} className="sticky top-0 md:top-16" style={{ height: stageHeight }}>
          {assembly}
          <Container className="relative flex h-full flex-col md:grid-site">
            <div
              ref={frame}
              className="relative min-h-0 flex-1 md:col-span-7 md:col-start-6 md:row-start-1 lg:col-span-8 lg:col-start-5"
            >
              {poster}
              {skip}
            </div>
            <ol
              ref={list}
              className="grid pb-4 md:col-span-5 md:col-start-1 md:row-start-1 md:self-center md:pb-0 lg:col-span-4"
            >
              {captions.map((caption, i) => (
                <li
                  key={caption.title}
                  data-active={i === 0 ? '' : undefined}
                  className="col-start-1 row-start-1 translate-y-8 opacity-0 transition duration-500 data-active:translate-y-0 data-active:opacity-100 data-past:-translate-y-8 motion-reduce:transition-none"
                >
                  <div className="flex gap-4 border border-line bg-paper p-4 md:block md:p-6">
                    <div className="w-2/5 shrink-0 md:w-full">
                      <StoryPhoto caption={caption} />
                    </div>
                    <div className="min-w-0 md:mt-4">
                      <CaptionText caption={caption} example={room.example} />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </Container>
        </div>
      </div>
    );
  }

  return (
    <div ref={track} style={{ height: trackHeight }}>
      <div ref={stage} className="sticky top-0 flex flex-col md:top-16 md:grid-site" style={{ height: stageHeight }}>
        <div className="relative min-h-0 flex-1 md:order-2 md:col-span-8">
          {poster}
          {assembly}
          {skip}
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
                <CaptionText caption={caption} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
