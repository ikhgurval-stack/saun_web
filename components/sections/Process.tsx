import { ExampleTag } from '@/components/ui/ExampleTag';
import { Section } from '@/components/ui/Section';
import { steps } from '@/data/process';
import { site } from '@/data/site';

export function Process() {
  return (
    <Section {...site.sections.process}>
      <ol className="border-b border-line">
        {steps.map((step, index) => (
          <li key={step.title} data-reveal className="grid-site items-baseline gap-y-2 border-t border-line py-6">
            <span className="type-label col-span-1 text-muted md:col-span-2">
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="col-span-3 flex items-baseline gap-2 md:col-span-4">
              <h3 className="type-h3">{step.title}</h3>
              {step.example && <ExampleTag />}
            </div>
            <p className="type-body col-span-3 col-start-2 text-muted md:col-span-6 md:col-start-auto">{step.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
