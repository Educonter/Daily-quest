// Draws the home-screen icons: a road at dusk that ends at a 20. Run with: node tools/icons.mjs (needs Playwright).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const font = readFileSync(new URL('../fonts/rakkas-latin.woff2', import.meta.url)).toString('base64');
const svg = `<style>@font-face{font-family:R;src:url(data:font/woff2;base64,${font})}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="display:block;width:100vw"><defs>
<linearGradient id="s" x2="0" y2="1"><stop stop-color="#1d0d26"/><stop offset=".45" stop-color="#5b2a6c"/><stop offset=".72" stop-color="#e5736f"/><stop offset=".8" stop-color="#ffd08a"/></linearGradient>
<radialGradient id="g"><stop stop-color="#ffe6b8"/><stop offset=".55" stop-color="#ff9ddb" stop-opacity=".55"/><stop offset="1" stop-color="#ff9ddb" stop-opacity="0"/></radialGradient>
<linearGradient id="r" x2="0" y2="1"><stop stop-color="#ffe6b8"/><stop offset="1" stop-color="#c06a7a"/></linearGradient></defs>
<path fill="url(#s)" d="M0 0h100v100H0z"/><circle cx="50" cy="42" r="50" fill="url(#g)"/>
<path fill="#3a1a47" d="M0 76l16-14 12 9 14-10 16 10 14-11 14 10 14-9v39H0z"/><path fill="#1d0d26" d="M0 82c24-8 76-8 100 0v18H0z"/>
<path fill="url(#r)" d="M49 77c14 3 12 7-1 10-12 3-20 7-22 13h44c-2-6-6-9-2-13 5-5 0-9-15-10z"/>
<g transform="translate(9 1.500) scale(.82)"><path fill="#ff9ddb" d="M50 8l35 20.500v41L50 90 15 69.500v-41z"/><path fill="#c4489a" d="M50 90l35-20.500L76 68zM85 28.500v41L76 68z"/><path fill="#e06bb8" d="M50 90L24 68h52zM50 8l35 20.500L50 26z"/><path fill="#ffd3ef" d="M50 26L24 68h52z"/>
<path fill="none" stroke="#1d0d26" stroke-width="2.200" stroke-linejoin="round" d="M50 8l35 20.500v41L50 90 15 69.500v-41zM50 8v18M15 28.500L50 26l35 2.500M15 28.500L24 68M85 28.500L76 68M50 26L24 68h52zM15 69.500L24 68l26 22 26-22 9 1.500"/>
<text x="50" y="65" text-anchor="middle" font-family="R" font-size="25" fill="#1d0d26">20</text></g></svg>`;
const browser = await chromium.launch();
for (const size of [180, 192, 512]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0">${svg}`);
  await page.evaluate(() => document.fonts.load('25px R'));
  await page.screenshot({ path: new URL(`../icons/icon-${size}.png`, import.meta.url).pathname });
}
await browser.close();
