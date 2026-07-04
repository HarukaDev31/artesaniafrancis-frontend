import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.artesaniafrancis.com',
  build: {
    inlineStylesheets: 'auto',
  },
  compressHTML: true,
  prefetch: false,
});
