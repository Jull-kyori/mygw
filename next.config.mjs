import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/** @type {import('next').NextConfig} */
const sharedConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'opengraph.githubassets.com' }],
  },
};

export default (phase) => ({
  ...sharedConfig,
  // Keep the dev server's output separate so `next build` cannot invalidate its chunks.
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
});
