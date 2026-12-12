import type { ReactNode } from 'react';
import { Container } from './Container';

type Props = {
  id: string;
  title: string;
  children: ReactNode;
};

/**
 * Hesgiin niitleg huree: garchig, zai, Container. data-reveal ni huvilbariin animatsiin davharga hodolgoj boloh
 * negjiig temdeglene; markup buh huvilbart ijil.
 */
export function Section({ id, title, children }: Props) {
  const titleId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={titleId} className="border-t border-line py-16 md:scroll-mt-16 md:py-24">
      <Container>
        <h2 id={titleId} data-reveal className="type-h2">
          {title}
        </h2>
        <div className="mt-8 md:mt-12">{children}</div>
      </Container>
    </section>
  );
}
