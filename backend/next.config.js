/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ["images.unsplash.com", "avatars.githubusercontent.com"],
  },
  async redirects() {
    return [
      { source: '/', destination: '/aazhi/index.html', permanent: false },
      { source: '/chat', destination: '/aazhi/index.html', permanent: false },
      { source: '/connections', destination: '/aazhi/index.html', permanent: false },
      { source: '/files', destination: '/aazhi/index.html', permanent: false },
      { source: '/settings', destination: '/aazhi/index.html', permanent: false },
      { source: '/voice', destination: '/aazhi/index.html', permanent: false },
      { source: '/workflows', destination: '/aazhi/index.html', permanent: false },
      { source: '/jarvis', destination: '/aazhi/index.html', permanent: false },
      { source: '/jarvis/:path*', destination: '/aazhi/:path*', permanent: false },
    ];
  },
};

module.exports = nextConfig;
