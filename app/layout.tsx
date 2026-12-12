import type { Metadata } from 'next';
import { IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { company, hero } from '@/data/company';
import './globals.css';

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

/**
 * Buh huudasnii undes: font, hel, ongo. Mongol o, u useg (U+04E8, U+04AE) cyrillic bish cyrillic-ext bagtsad
 * baidag tul hoyuulang ni achaalna.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="mn" className={`${sans.variable} ${mono.variable}`}>
      <body className="type-body bg-paper font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
