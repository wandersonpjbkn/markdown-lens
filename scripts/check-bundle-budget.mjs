/**
 * Enforces the bundle budget from ROADMAP.md.
 *
 * Measured after `vite build`, on the gzipped size of everything the initial
 * route loads. A budget nobody measures is a wish.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const BUDGET_BYTES = 300 * 1024;
const ASSETS_DIR = 'dist/assets';

let assets;
try {
  assets = readdirSync(ASSETS_DIR);
} catch {
  console.error(`No build output at ${ASSETS_DIR}. Run "npm run build" first.`);
  process.exit(1);
}

const measured = assets
  .filter((name) => name.endsWith('.js') || name.endsWith('.css'))
  .map((name) => {
    const path = join(ASSETS_DIR, name);
    return {
      name,
      raw: statSync(path).size,
      gzip: gzipSync(readFileSync(path), { level: 9 }).length,
    };
  })
  .sort((a, b) => b.gzip - a.gzip);

const total = measured.reduce((sum, asset) => sum + asset.gzip, 0);
const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

console.log('| asset | raw | gzipped |');
console.log('|---|---:|---:|');
for (const asset of measured) {
  console.log(`| ${asset.name} | ${kb(asset.raw)} | ${kb(asset.gzip)} |`);
}
console.log(`\nTotal gzipped: ${kb(total)} of ${kb(BUDGET_BYTES)} budget.`);

if (total > BUDGET_BYTES) {
  console.error(
    `\nOver budget by ${kb(total - BUDGET_BYTES)}. Either reduce it, or revise the budget in an ADR — do not raise this number quietly.`,
  );
  process.exit(1);
}

console.log(`Headroom: ${kb(BUDGET_BYTES - total)}.`);
