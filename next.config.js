/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['lenis'],
  // Browsers ask for /favicon.ico even when the page names another icon.
  async rewrites() {
    return [{ source: "/favicon.ico", destination: "/images/icon.png" }];
  },
  images: {
    domains: [
      "api.microlink.io",
    ],
  },
}

module.exports = nextConfig
