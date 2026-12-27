/**
 * Draws the icons and the share image.
 * The results are committed, so this only needs to run when the look changes:
 *
 *   npm run assets
 */
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const YELLOW = '#ffc20e';
const BLACK = '#15161a';
const ASPHALT = '#24262b';
const SIDE = '#a7aaab';

// "KY" in Anek Latin, condensed extra bold, as outlines.
const KY =
  'M573 0 403 -563H375V-744H403L563 -1278H887L672 -650V-719L900 0ZM74 0V-1278H386V0ZM1165 -312 896 -1278H1213L1271 -930L1304 -702H1320L1353 -930L1408 -1278H1725L1459 -312ZM1159 0V-612H1465V0Z';

/** The stone in a 0 0 250 350 box. */
const FACE = 'M0 126C0 50 50 0 125 0S250 50 250 126V342a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8Z';
const CAP = 'M0 126C0 50 50 0 125 0S250 50 250 126V130H0Z';
const LETTERS = { x: 31, y: 308, scale: 0.1105 };

const stone = `
  <path d="${FACE}" fill="${SIDE}" transform="translate(13 0)"/>
  <path d="${FACE}" fill="#fff"/>
  <path d="${CAP}" fill="${YELLOW}"/>
  <path d="${KY}" fill="${BLACK}" transform="translate(${LETTERS.x - 74 * LETTERS.scale} ${LETTERS.y}) scale(${LETTERS.scale})"/>`;

const icon = ({ size, x, y, scale, radius = 0 }) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}">
  <rect width="512" height="512" rx="${radius}" fill="${ASPHALT}"/>
  <g transform="translate(${x} ${y}) scale(${scale})">${stone}</g>
</svg>`;

const normal = { x: 122, y: 73, scale: 1.045 };

const png = (svg, size) => sharp(Buffer.from(svg), { density: 300 }).resize(size, size).png({ compressionLevel: 9 });

/** An .ico is a small header in front of a PNG. */
async function ico(svg) {
  const image = await png(svg, 32).toBuffer();
  const head = Buffer.alloc(22);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(1, 4);
  head.writeUInt8(32, 6);
  head.writeUInt8(32, 7);
  head.writeUInt16LE(1, 10);
  head.writeUInt16LE(32, 12);
  head.writeUInt32LE(image.length, 14);
  head.writeUInt32LE(22, 18);
  return Buffer.concat([head, image]);
}

const rounded = icon({ size: 512, ...normal, radius: 96 });
await writeFile('public/favicon.svg', `${rounded.trim()}\n`);
await writeFile('public/favicon.ico', await ico(rounded));
await png(icon({ size: 512, ...normal }), 180).toFile('public/apple-touch-icon.png');

// Share image, 1200 x 630.
const data = async (file, type) => `data:${type};base64,${(await readFile(file)).toString('base64')}`;
const font = await data('src/assets/fonts/anek-latin.woff2', 'font/woff2');
const hindi = await data('src/assets/fonts/anek-devanagari.woff2', 'font/woff2');
const photo = await data('src/assets/photos/krish-mountains.jpg', 'image/jpeg');
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`
<style>
  @font-face { font-family: A; src: url(${font}); font-weight: 400 800; font-stretch: 75% 100%; }
  @font-face { font-family: H; src: url(${hindi}); font-weight: 700; }
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; background: ${YELLOW}; color: ${BLACK}; font-family: A; position: relative; overflow: hidden; }
  h1 { position: absolute; left: 56px; top: 34px; font: 800 288px/0.77 A; font-stretch: 75%; letter-spacing: -0.025em; }
  p { position: absolute; left: 64px; bottom: 76px; font-size: 35px; line-height: 1.2; font-weight: 600; font-stretch: 88%; }
  img { position: absolute; right: 0; top: 0; width: 470px; height: 606px; object-fit: cover; object-position: 55% 78%; }
  .stone { position: absolute; left: 640px; bottom: 24px; width: 168px; height: 235px; }
  .stone svg { overflow: visible; width: 168px; height: 235px; }
  .label { position: absolute; inset: 40% 0 0; text-align: center; font: 700 38px/1 H, A; font-stretch: 75%; }
  .road { position: absolute; inset: auto 0 0; height: 24px; background: ${ASPHALT}; }
  .road::after { content: ''; position: absolute; inset: 10px 0; background: repeating-linear-gradient(90deg, #fff 0 34px, transparent 34px 62px); }
</style>
<h1>Krish<br>Yadav</h1>
<p>Travel creator and trip host, Jaipur</p>
<img src="${photo}">
<div class="stone"><svg viewBox="0 0 250 350"><path d="${FACE}" fill="${SIDE}" transform="translate(13 0)"/><path d="${FACE}" fill="#fff"/><path d="${CAP}" fill="${YELLOW}"/></svg>
<div class="label">जयपुर<br><span style="font-family:A">Jaipur</span><br><b style="font:800 60px/0.95 A;font-stretch:75%">0</b></div></div>
<div class="road"></div>`);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
const shot = await page.screenshot();
await browser.close();
await sharp(shot).png({ palette: true, quality: 90, compressionLevel: 9 }).toFile('public/og.png');
console.log('Icons and share image written.');
