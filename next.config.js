/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  images: { domains: ["lh3.googleusercontent.com", "avatars.githubusercontent.com"] },
  experimental: { serverActions: { allowedOrigins: ["localhost:3000"] } },
};
module.exports = nextConfig;
