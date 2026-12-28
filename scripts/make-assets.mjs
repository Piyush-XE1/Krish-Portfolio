/** Draws the icons and the share image. Run "npm run assets" when the look changes. */
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

// The icon is a corner of the colour chart.
const patches = ['#e0a32e', '#af363c', '#0885a1', '#f3f3f2'];
const icon = (radius) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="${radius}" fill="#131313"/>
${patches.map((c, i) => `  <rect x="${i % 2 ? 34 : 11}" y="${i > 1 ? 34 : 11}" width="19" height="19" fill="${c}"/>`).join('\n')}
</svg>
`;
await writeFile('public/favicon.svg', icon(10));
await sharp(Buffer.from(icon(0)), { density: 400 }).resize(180, 180).png().toFile('public/apple-touch-icon.png');

const data = async (file, type) => `data:${type};base64,${(await readFile(file)).toString('base64')}`;
const font = await data('node_modules/@fontsource-variable/familjen-grotesk/files/familjen-grotesk-latin-wght-normal.woff2', 'font/woff2');
const photo = await data('src/assets/krish-camera.jpg', 'image/jpeg');
const source = await readFile('src/data/shoots.ts', 'utf8');
const strip = [...source.matchAll(/\['(#\w{6})'/g)].map(([, c]) => `<i style="background:${c}"></i>`).join('');

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<style>
  @font-face { font-family: F; src: url(${font}); font-weight: 400 700; }
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; background: #b9bab9; color: #131313; font-family: F; position: relative; overflow: hidden; }
  h1 { position: absolute; left: 52px; top: 44px; font-size: 150px; line-height: .9; letter-spacing: -.04em; font-weight: 600; }
  p { position: absolute; left: 58px; bottom: 82px; font-size: 40px; line-height: 1.15; font-weight: 600; letter-spacing: -.02em; }
  img { position: absolute; right: 0; top: 0; width: 600px; height: 590px; object-fit: cover; object-position: 55% 20%; }
  div { position: absolute; inset: auto 0 0; height: 40px; display: flex; } i { flex: 1; }
</style><h1>Krish<br>Yadav</h1><p>Photos and films for<br>weddings, events, anything</p><img src="${photo}"><div>${strip}</div>`);
await page.evaluate(() => document.fonts.ready);
const shot = await page.screenshot();
await browser.close();
await sharp(shot).jpeg({ quality: 88, mozjpeg: true }).toFile('public/og.jpg');
