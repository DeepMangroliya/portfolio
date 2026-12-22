import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Set SITE_URL when deploying to a custom domain.
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://deepmangroliya.pages.dev',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'always' },
});