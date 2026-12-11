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

export function Button({ href, variant = 'primary', children }: Props) {
  // Messenger opens in a new tab so the site stays open behind it.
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
