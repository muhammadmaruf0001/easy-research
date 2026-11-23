// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://easy-research.pages.dev',
  output: 'server',
  adapter: cloudflare({ imageService: 'passthrough' }),
  build: { inlineStylesheets: 'auto' },
  vite: { build: { assetsInlineLimit: 0 } },
  security: { checkOrigin: true },
});
