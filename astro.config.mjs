import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: process.env.SITE_URL || 'https://calculadorasfiscales.com',
  output: 'static',
  outDir: 'dist',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (page) => !page.includes('/dashboard') })],
});
