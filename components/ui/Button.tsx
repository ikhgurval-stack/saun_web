import type { ReactNode } from 'react';

type Props = {
  href: string;
  variant?: 'primary' | 'secondary';
  children: ReactNode;
};

const variants = {
  primary: 'bg-accent text-paper hover:bg-ink',
  secondary: 'border border-ink text-ink hover:bg-ink hover:text-paper',
};

/**
 * Holboosiig tovch helbereer haruulna. Gadaad holboos (Messenger) shine tab-d neegdeh tul sait ard ni neelttei uldene.
 */
export function Button({ href, variant = 'primary', children }: Props) {
  const external = href.startsWith('http');
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      className={`type-body inline-flex h-12 items-center justify-center px-6 font-medium transition-colors ${variants[variant]}`}
    >
      {children}
    </a>
  );
}
