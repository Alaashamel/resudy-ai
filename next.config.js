/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  images: { domains: ["lh3.googleusercontent.com", "avatars.githubusercontent.com"] },
  webpack: (config, { isServer }) => {
    if (isServer) {
config.resolve.fullySpecified = false;
      config.externals.push(/node:/, 'node:stream', 'node:process', 'node:util', 'node:buffer');
    }
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
    };
    return config;
  },
  experimental: {
    serverActions: { allowedOrigins: ["localhost:3000"] },
  },
};
module.exports = nextConfig;
