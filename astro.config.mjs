import { defineConfig } from 'astro/config';

export default defineConfig({
  // Cambia esta URL si conectas un dominio personalizado en Cloudflare Pages
  site: 'https://almejanrrols.pages.dev',
  output: 'static',
  // Precarga la página al pasar el mouse por un enlace: abrir entradas se siente instantáneo
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  build: {
    inlineStylesheets: 'always',
  },
});
