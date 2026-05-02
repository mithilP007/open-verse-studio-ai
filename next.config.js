/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: { bodySizeLimit: '50mb' }
  },
  async rewrites() {
    return [
      {
        source: '/comfy/:path*',
        destination: 'http://127.0.0.1:8188/:path*'
      }
    ];
  },
  images: {
    remotePatterns: [
      { hostname: '127.0.0.1' },
      { hostname: 'localhost' }
    ]
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  }
};

module.exports = nextConfig;
