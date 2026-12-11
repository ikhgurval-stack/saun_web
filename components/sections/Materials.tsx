import { ExampleTag } from '@/components/ui/ExampleTag';
import { Section } from '@/components/ui/Section';
import { materials } from '@/data/materials';
import { site } from '@/data/site';

export function Materials() {
  return (
    <Section {...site.sections.materials}>
      <ul className="border-b border-line">
        {materials.map((material) => (
          <li key={material.name} data-reveal className="grid-site items-baseline gap-y-2 border-t border-line py-6">
            <p className="type-label col-span-4 text-muted md:col-span-2">{material.use}</p>
            <div className="col-span-4 flex items-baseline gap-2">
              <h3 className="type-h3">{material.name}</h3>
              {material.example && <ExampleTag />}
            </div>
            <p className="type-body col-span-4 text-muted md:col-span-6">{material.note}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
