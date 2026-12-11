import type { ReactNode } from 'react';
import { ContactButtons } from '@/components/ui/ContactButtons';
import { ExampleTag } from '@/components/ui/ExampleTag';
import { Section } from '@/components/ui/Section';
import { company, phoneHref } from '@/data/company';
import { site } from '@/data/site';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-t border-line py-4">
      <dt className="type-small text-muted">{label}</dt>
      <dd className="type-body mt-2">{children}</dd>
    </div>
  );
}

export function Contact() {
  const { labels } = site;
  return (
    <Section {...site.sections.contact}>
      <div className="grid-site gap-y-12">
        <div data-reveal className="col-span-4 flex flex-col items-start gap-6 md:col-span-6">
          {company.example && <ExampleTag />}
          <a href={phoneHref} className="type-h2 font-mono">
            {company.phone}
          </a>
          <div className="flex flex-wrap gap-4">
            <ContactButtons />
          </div>
        </div>
        <dl data-reveal className="col-span-4 border-b border-line md:col-span-6">
          <Row label={labels.address}>{company.address}</Row>
          <Row label={labels.hours}>
            {company.hours.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </Row>
          <Row label={labels.socials}>
            <span className="flex flex-wrap gap-x-6">
              {company.socials.map((social) => (
                <a key={social.href} href={social.href} target="_blank" rel="noreferrer" className="underline">
                  {social.label}
                </a>
              ))}
            </span>
          </Row>
        </dl>
      </div>
    </Section>
  );
}
