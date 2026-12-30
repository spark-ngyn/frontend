import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: process.env.BUILD_STANDALONE === 'true' ? 'standalone' : undefined,
  transpilePackages: ['geist'],
  compiler: {
    // Keep errors: they are the only trace of a failed backend call
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error'] } : false
  }
};

export default nextConfig;
