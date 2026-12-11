import { ExampleTag } from '@/components/ui/ExampleTag';
import { Section } from '@/components/ui/Section';
import { site } from '@/data/site';
import { testimonials } from '@/data/testimonials';

export function Testimonials() {
  return (
    <Section {...site.sections.testimonials}>
      <ul className="grid-site gap-y-12">
        {testimonials.map((testimonial) => (
          <li key={testimonial.id} data-reveal className="col-span-4 md:col-span-6 lg:col-span-4">
            <figure className="flex h-full flex-col items-start gap-4 border-t border-line pt-6">
              {testimonial.example && <ExampleTag />}
              <blockquote className="type-lead">{testimonial.text}</blockquote>
              {/* Pushed down so captions line up across cards of different lengths. */}
              <figcaption className="type-small mt-auto text-muted">
                {testimonial.author}, {testimonial.location}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
