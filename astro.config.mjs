// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://easy-research.pages.dev',
  output: 'server',
  adapter: cloudflare({ imageService: 'passthrough' }),
  integrations: [react()],
  build: { inlineStylesheets: 'auto' },
  vite: { build: { assetsInlineLimit: 0 }, plugins: [tailwindcss()] },
  security: { checkOrigin: true },
});
