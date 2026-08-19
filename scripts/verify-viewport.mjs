/**
 * Verifies the responsive criterion in a real browser instead of by inspection.
 *
 * Measures horizontal overflow at each viewport and captures screenshots for
 * review. The 320 px exit criterion in docs/phases/phase-1-core-preview.md is
 * checked with this, not by looking at the CSS and hoping.
 *
 * Usage: npm run verify:viewport
 */
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';

const server = await createServer({
  configFile: fileURLToPath(new URL('../vite.config.ts', import.meta.url)),
  server: { port: 5188 },
});
await server.listen();

const doc = readFileSync('README.md', 'utf8');
const browser = await chromium
  .launch({ executablePath: '/opt/pw-browsers/chromium' })
  .catch(() => chromium.launch());

const shots = [
  { name: 'empty-desktop', width: 1280, height: 900, scheme: 'light', open: false },
  { name: 'empty-mobile-320', width: 320, height: 720, scheme: 'light', open: false },
  { name: 'document-desktop-light', width: 1280, height: 1000, scheme: 'light', open: true },
  { name: 'document-desktop-dark', width: 1280, height: 1000, scheme: 'dark', open: true },
  { name: 'document-mobile-320', width: 320, height: 900, scheme: 'light', open: true },
];

for (const shot of shots) {
  const context = await browser.newContext({
    viewport: { width: shot.width, height: shot.height },
    colorScheme: shot.scheme,
  });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(String(error)));

  await page.goto('http://localhost:5188/', { waitUntil: 'networkidle' });

  if (shot.open) {
    await page.evaluate((source) => {
      const event = new ClipboardEvent('paste', {
        clipboardData: new DataTransfer(),
        bubbles: true,
      });
      event.clipboardData.setData('text/plain', source);
      window.dispatchEvent(event);
    }, doc);
    await page.waitForSelector('.markdown-body', { timeout: 5000 });
  }

  // Horizontal overflow check — the 320 px criterion, measured not assumed.
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));

  await page.screenshot({ path: `screenshots/${shot.name}.png`, fullPage: false });
  console.log(
    `${shot.name.padEnd(24)} viewport ${String(shot.width).padStart(4)}px · scrollWidth ${overflow.scrollWidth} · overflow ${overflow.scrollWidth > overflow.clientWidth ? 'YES' : 'no'} · console errors ${errors.length}`,
  );
  if (errors.length > 0) console.log('   ', errors.slice(0, 3));
  await context.close();
}

await browser.close();
await server.close();
