// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages: el workflow define SITE (https://<owner>.github.io) y BASE_PATH (/<repo>).
// En local se sirve desde la raíz.
export default defineConfig({
  site: process.env.SITE || 'http://localhost:4321',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'always' },
});
