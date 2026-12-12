import Image from 'next/image';
import { ExampleTag } from '@/components/ui/ExampleTag';
import { Section } from '@/components/ui/Section';
import { projects } from '@/data/projects';
import { site } from '@/data/site';

/**
 * Zurag ireh hurtel zagalmai temdeg haruulna: tehnikiin zurgand "end zurag orno" gesen ulamjlalt temdeg.
 */
function PhotoPlaceholder() {
  return (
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
  );
}

export function Projects() {
  return (
    <Section {...site.sections.projects}>
      <ul className="grid-site gap-y-12">
        {projects.map((project) => (
          <li key={project.id} data-reveal className="col-span-4 md:col-span-6 lg:col-span-4">
            <div className="relative aspect-4/3 bg-wood">
              {project.image ? (
                <Image
                  src={project.image}
                  alt={`${project.title}, ${project.location}`}
                  fill
                  sizes="(min-width: 64rem) 33vw, (min-width: 48rem) 50vw, 100vw"
                  className="object-cover"
                />
              ) : (
                <PhotoPlaceholder />
              )}
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-4">
              <h3 className="type-h3">{project.title}</h3>
              {project.example && <ExampleTag />}
            </div>
            <p className="type-small mt-2 text-muted">
              {project.location} · <span className="font-mono">{project.year}</span>
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
