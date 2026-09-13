import { withPayload } from '@payloadcms/next/withPayload';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // This app is the newsroom, not the website. It is never exposed to readers —
  // it reaches you over a Cloudflare Tunnel at admin.zoldkocsi.hu.
  reactStrictMode: true,

  // The whole app IS the admin, so the bare host goes straight there.
  async redirects() {
    return [{ source: '/', destination: '/admin', permanent: false }];
  },

  // The Astro project one level up has its own lockfile; be explicit about ours.
  outputFileTracingRoot: import.meta.dirname,
};

export default withPayload(nextConfig);
