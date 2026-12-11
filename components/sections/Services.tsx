import { ExampleTag } from '@/components/ui/ExampleTag';
import { Section } from '@/components/ui/Section';
import { services } from '@/data/services';
import { site } from '@/data/site';

export function Services() {
  return (
    <Section {...site.sections.services}>
      <ul className="grid-site gap-y-8">
        {services.map((service) => (
          <li key={service.title} data-reveal className="col-span-4 border-t border-line pt-4 md:col-span-6 lg:col-span-3">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="type-h3">{service.title}</h3>
              {service.example && <ExampleTag />}
            </div>
            <p className="type-body mt-2 text-muted">{service.text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
