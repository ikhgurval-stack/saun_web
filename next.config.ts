import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  // Folders above this project hold other lockfiles, which made Next.js guess the wrong root.
  turbopack: { root: __dirname },
};

export default nextConfig;
