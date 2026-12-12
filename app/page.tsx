import { Container } from '@/components/ui/Container';
import { site } from '@/data/site';

/**
 * Huvilbar songoh nuur. Engiin <a> holboos: huvilbar bur tusdaa sait tul buten achaalalt zov, Next-iin prefetch
 * Windows deer build hiihed 404 ogdog.
 */
export default function Home() {
  const { chooser } = site;
  return (
    <main className="py-16 md:py-24">
      <Container>
        <div className="grid-site">
          <div className="col-span-4 flex flex-col gap-4 md:col-span-8">
            <h1 className="type-h2">{chooser.title}</h1>
            <p className="type-lead text-muted">{chooser.lead}</p>
          </div>
        </div>
        <ul className="grid-site mt-12 gap-y-4">
          {chooser.variants.map((variant) => (
            <li key={variant.href} className="col-span-4 md:col-span-6 lg:col-span-4">
              <a
                href={variant.href}
                className="flex h-full flex-col gap-4 border border-line p-6 transition-colors hover:border-ink md:p-8"
              >
                <span className="type-label text-muted">{variant.label}</span>
                <span className="type-h3">{variant.name}</span>
                <span className="type-body text-muted">{variant.text}</span>
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </main>
  );
}
