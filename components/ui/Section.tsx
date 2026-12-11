import type { ReactNode } from 'react';
import { Container } from './Container';

type Props = {
  id: string;
  title: string;
  children: ReactNode;
};

export function Section({ id, title, children }: Props) {
  const titleId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={titleId} className="border-t border-line py-16 md:py-24">
      <Container>
        {/* data-reveal marks a unit that a variant's animation layer may animate;
            the markup itself is the same in both variants. */}
        <h2 id={titleId} data-reveal className="type-h2">
          {title}
        </h2>
        <div className="mt-8 md:mt-12">{children}</div>
      </Container>
    </section>
  );
}
