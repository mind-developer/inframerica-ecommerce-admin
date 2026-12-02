import type { NextConfig } from 'next';
import { BASE_PATH } from './src/constants/basePath';

const nextConfig: NextConfig = {
  // Self-contained server in .next/standalone for the Docker image (Dockerfile).
  output: 'standalone',
  // Same domain as the storefront: the admin lives under /admin (nginx sends /admin here).
  basePath: BASE_PATH,
  async redirects() {
    return [
      { source: '/', destination: BASE_PATH, basePath: false, permanent: false },
      // Course images are stored as /images/... In hml nginx sends that to the storefront, which has them;
      // locally the admin's own copy answers under the base path.
      { source: '/images/:path*', destination: `${BASE_PATH}/images/:path*`, basePath: false, permanent: false },
    ];
  },
  // Cache Components + Partial Prefetching (ADR-0005): data is cached with `'use cache'` + `cacheTag`,
  // request-time reads (session, cart) stream behind <Suspense>.
  cacheComponents: true,
  partialPrefetching: true,
  typedRoutes: true,
  turbopack: {
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' },
    },
  },
};

export default nextConfig;
