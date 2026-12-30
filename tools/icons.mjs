// Draws the home-screen icons. Run with: node tools/icons.mjs (needs Playwright).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="display:block;width:100vw">
<path fill="#261232" d="M0 0h100v100H0z"/><g transform="rotate(-14 50 50)"><rect x="24" y="14" width="52" height="72" rx="6" fill="#fff1f8"/><rect x="28" y="18" width="44" height="64" rx="3" fill="#cf331d"/></g><g transform="translate(14 14) scale(.72)"><path fill="#ff9ddb" d="M50 13l32 18.500v37L50 87 18 68.500v-37z"/>
<path fill="#e35fb4" d="M50 13l32 18.500L50 32zM82 31.500v37L71 65zM50 87l32-18.500L71 65z"/><path fill="#ffc4ea" d="M50 32L29 65h42z"/>
<path fill="none" stroke="#1d0d26" stroke-width="1.800" stroke-linejoin="round" d="M50 13v19M18 31.500L50 32l32-.5M18 31.500L29 65M82 31.500L71 65M50 32L29 65h42zM18 68.500L29 65l21 22 21-22 11 3.500"/>
<path fill="#1d0d26" d="M47.500 42h5v11h5.500L50 62l-8-9h5.500z" transform="rotate(180 50 52)"/></g></svg>`;
const browser = await chromium.launch();
for (const size of [180, 192, 512]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0">${svg}`);
  await page.screenshot({ path: new URL(`../icons/icon-${size}.png`, import.meta.url).pathname });
}
await browser.close();
