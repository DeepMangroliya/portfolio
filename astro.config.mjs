import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// SITE_URL overrides the canonical address used in links, the sitemap and social previews.
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://deepmangroliya.com',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'always' },
});