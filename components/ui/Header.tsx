import { company, phoneHref } from '@/data/company';
import { site } from '@/data/site';
import { Button } from './Button';
import { Container } from './Container';
import { ExampleTag } from './ExampleTag';

export function Header() {
  return (
    <header className="border-b border-line bg-paper md:sticky md:top-0 md:z-10">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-baseline gap-2">
            <span className="type-body font-medium">{company.name}</span>
            {company.example && <ExampleTag />}
          </div>
          <div className="hidden items-center gap-6 md:flex">
            <a href={phoneHref} className="type-body font-mono">
              {company.phone}
            </a>
            <Button href={company.messenger} variant="secondary">
              {site.labels.messenger}
            </Button>
          </div>
        </div>
      </Container>
    </header>
  );
}
