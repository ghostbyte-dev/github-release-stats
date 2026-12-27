import type { NextConfig } from 'next';
import { withPlausibleProxy } from 'next-plausible';

const nextConfig: NextConfig = {
  output: "standalone",
  // Stop `next dev` from generating AGENTS.md
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
      },
    ],
  },
};

export default withPlausibleProxy({
  src: 'https://plausible.ghostbyte.dev/js/pa-FlRc6Ugu6f1b8Gshe9MDJ.js',
})(nextConfig);
