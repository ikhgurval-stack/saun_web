import type { Metadata } from 'next';
import { IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { company, hero } from '@/data/company';
import './globals.css';

// Mongolian Ө and Ү are in the cyrillic-ext subset, not in cyrillic.
const sans = IBM_Plex_Sans({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  weight: ['400', '500'],
  variable: '--font-plex-sans',
});

const mono = IBM_Plex_Mono({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  weight: '400',
  variable: '--font-plex-mono',
});

export const metadata: Metadata = {
  title: company.name,
  description: hero.text,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="mn" className={`${sans.variable} ${mono.variable}`}>
      <body className="type-body bg-paper font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
