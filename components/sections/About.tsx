import { ExampleTag } from '@/components/ui/ExampleTag';
import { Section } from '@/components/ui/Section';
import { about } from '@/data/company';
import { site } from '@/data/site';

export function About() {
  return (
    <Section {...site.sections.about}>
      <div className="grid-site gap-y-12">
        <div data-reveal className="col-span-4 flex flex-col items-start gap-6 md:col-span-7">
          {about.example && <ExampleTag />}
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph} className="type-lead">
              {paragraph}
            </p>
          ))}
        </div>
        <dl data-reveal className="col-span-4 border-b border-line md:col-span-4 md:col-start-9">
          {about.stats.map((stat) => (
            <div key={stat.label} className="flex items-baseline justify-between gap-4 border-t border-line py-4">
              <dt className="type-small flex items-baseline gap-2 text-muted">
                {stat.label}
                {stat.example && <ExampleTag />}
              </dt>
              <dd className="flex items-baseline gap-2">
                <span className="type-h2 font-mono">{stat.value}</span>
                {/* Fixed width so the numbers line up whatever the unit's length. */}
                <span className="type-small w-12">{stat.unit}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
