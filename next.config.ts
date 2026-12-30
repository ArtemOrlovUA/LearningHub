import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // firebase-admin loads files of lru-cache that Next does not find by itself, and without them
  // every page fails on Vercel. `next start` does not show it: it has the whole node_modules.
  outputFileTracingIncludes: {
    '/**': ['./node_modules/**/lru-cache/dist/**/*.js', './node_modules/**/lru-cache/package.json'],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        source: '/earth.webp',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }],
      },
    ];
  },
};

export default nextConfig;
