import { defineConfig } from 'astro/config';

/*
 * SITE_URL   full address of the live site, e.g. https://krishyadav.in
 * BASE_PATH  only if the site lives in a folder, e.g. /Krish-Portfolio
 *
 * On Vercel neither is needed: the address comes from the project's domain.
 */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export default defineConfig({
  site: process.env.SITE_URL || (vercel ? `https://${vercel}` : 'http://localhost:4321'),
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
