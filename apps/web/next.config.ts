import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@moviehub/shared'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'image.tmdb.org' },
      { protocol: 'https', hostname: '**.cloudflarestream.com' },
    ],
  },
};

export default nextConfig;
