import { defineConfig } from 'astro/config';

export default defineConfig({
  // Cambia esta URL si conectas un dominio personalizado en Cloudflare Pages
  site: 'https://almejanrrols.pages.dev',
  output: 'static',
  build: {
    inlineStylesheets: 'always',
  },
});
