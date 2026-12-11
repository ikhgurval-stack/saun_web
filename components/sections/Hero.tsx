import Image from 'next/image';
import { ContactButtons } from '@/components/ui/ContactButtons';
import { Container } from '@/components/ui/Container';
import { ExampleTag } from '@/components/ui/ExampleTag';
import { hero } from '@/data/company';
import { site } from '@/data/site';

type Props = {
  variant: 'a' | 'b';
};

// Variant B leads with a large photo. Until the client sends one, the cross shows where it goes.
// overflow-clip, not overflow-hidden: a hidden overflow becomes a scroll container, and the
// parallax would then follow that frame instead of the page scroll.
function HeroPhoto() {
  return (
    <div className="relative mt-12 aspect-4/5 overflow-clip bg-wood md:mt-16 md:aspect-16/9">
      <div data-parallax className="absolute inset-0">
        {hero.image ? (
          <Image
            src={hero.image.src}
            alt={hero.image.alt}
            fill
            preload
            sizes="(min-width: 80rem) 76rem, 100vw"
            className="object-cover"
          />
        ) : (
          <>
            <svg
              aria-hidden="true"
              className="absolute inset-0 size-full text-ink/15"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <path d="M0 0L100 100M100 0L0 100" stroke="currentColor" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="absolute inset-0 grid place-items-center">
              <span className="type-label bg-wood px-2">{site.labels.photo}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function Hero({ variant }: Props) {
  return (
    <section className="py-16 md:py-24">
      <Container>
        <div className="grid-site">
          <div data-intro className="col-span-4 flex flex-col items-start gap-4 md:col-span-9 lg:col-span-8">
            {hero.example && <ExampleTag />}
            <h1 className="type-display">{hero.title}</h1>
            <p className="type-lead text-muted">{hero.text}</p>
            <div className="mt-4 flex flex-wrap gap-4">
              <ContactButtons />
            </div>
          </div>
        </div>
        {variant === 'b' && <HeroPhoto />}
      </Container>
    </section>
  );
}
