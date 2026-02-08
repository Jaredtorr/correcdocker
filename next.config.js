/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',

  reactStrictMode: true,

  poweredByHeader: false,

  experimental: {
    optimizePackageImports: ['postgres', 'zod']
  }
};

module.exports = nextConfig;
