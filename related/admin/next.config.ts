import type { NextConfig } from 'next';
import path from 'node:path';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Allow the product media endpoint to validate its complete 50 MiB request.
  experimental: { proxyClientMaxBodySize: 50 * 1024 * 1024 },
  distDir: process.env.LUMIQ_NEXT_DIST_DIR ?? '.next',
  devIndicators: { position: 'bottom-right' },
  turbopack: { root: path.resolve(import.meta.dirname) },
  outputFileTracingIncludes: {
    '/api/media/complete': ['./vendor/ffprobe', './vendor/ffprobe.LICENSE'],
    '/api/content/publish': ['./vendor/ffprobe', './vendor/ffprobe.LICENSE'],
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
        { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
      ],
    }];
  },
};

export default nextConfig;
