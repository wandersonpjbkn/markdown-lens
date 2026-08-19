/**
 * Derives the large-document warning threshold from measurement (SPEC-001 D-3),
 * and tracks the content shapes the pipeline handles badly.
 *
 * Writes a table to stdout. Paste the result into
 * docs/measurements/render-performance.md together with the machine it ran on.
 *
 * Usage: npm run measure:render
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath, URL } from 'node:url';
import { createServer } from 'vite';

const BUDGET_MS = 500;
const SAMPLES = 5;

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true },
  resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },
});
const { renderMarkdown } = await server.ssrLoadModule('/src/domain/rendering/render-markdown.ts');

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

function timeRender(source) {
  renderMarkdown(source); // warm up
  const timings = [];
  for (let run = 0; run < SAMPLES; run += 1) {
    const startedAt = performance.now();
    renderMarkdown(source);
    timings.push(performance.now() - startedAt);
  }
  return median(timings);
}

const kb = (bytes) => (bytes / 1024).toFixed(1);
const verdict = (ms) => (ms <= BUDGET_MS ? 'yes' : 'NO');

console.log(`node ${process.version} · budget ${BUDGET_MS} ms · median of ${SAMPLES} runs\n`);

// -- 1. Real documents: this repository's own prose. -------------------------
console.log('## Real documents\n');
console.log('| document | KB | median ms | within budget |');
console.log('|---|---:|---:|:-:|');

const realDocuments = ['CLAUDE.md', 'ROADMAP.md', 'README.md', 'docs/standards/code-standards.md'];
let concatenated = '';
for (const path of realDocuments) {
  const source = readFileSync(path, 'utf8');
  concatenated += `${source}\n\n`;
  console.log(
    `| ${path} | ${kb(Buffer.byteLength(source))} | ${timeRender(source).toFixed(1)} | ${verdict(timeRender(source))} |`,
  );
}
const allDocs = readdirSync('docs/standards')
  .filter((name) => name.endsWith('.md'))
  .map((name) => readFileSync(join('docs/standards', name), 'utf8'))
  .join('\n\n');
console.log(
  `| all of docs/standards | ${kb(Buffer.byteLength(allDocs))} | ${timeRender(allDocs).toFixed(1)} | ${verdict(timeRender(allDocs))} |`,
);

// -- 2. Prose scaling: the shape most documents actually have. ---------------
console.log('\n## Prose-dominant documents\n');
console.log('| KB | median ms | within budget |');
console.log('|---:|---:|:-:|');

const proseUnit =
  '## A section\n\nA paragraph of prose with **bold**, *italic*, `inline code`, and a [link](https://example.com). It runs long enough to look like real writing rather than a benchmark.\n\n- a list item\n- another list item\n\n';

let largestProseWithinBudget = 0;
for (const sizeKb of [10, 25, 50, 100, 200, 400]) {
  const source = proseUnit.repeat(Math.ceil((sizeKb * 1024) / Buffer.byteLength(proseUnit)));
  const result = timeRender(source);
  if (result <= BUDGET_MS) largestProseWithinBudget = sizeKb;
  console.log(`| ${sizeKb} | ${result.toFixed(1)} | ${verdict(result)} |`);
  if (result > BUDGET_MS) break;
}

// -- 3. Tables: the pathological shape. --------------------------------------
console.log('\n## Table rows (the pathological shape)\n');
console.log('| rows | KB | median ms | growth vs previous |');
console.log('|---:|---:|---:|---:|');

let previous;
for (const rows of [200, 400, 800, 1600]) {
  const source = '| column a | column b |\n|---|---|\n' + '| value one | value two |\n'.repeat(rows);
  const result = timeRender(source);
  const growth = previous === undefined ? '—' : `${(result / previous).toFixed(1)}x for 2x input`;
  console.log(`| ${rows} | ${kb(Buffer.byteLength(source))} | ${result.toFixed(1)} | ${growth} |`);
  previous = result;
}

console.log(
  `\nLargest prose-dominant document within the ${BUDGET_MS} ms budget: ${largestProseWithinBudget} KB`,
);
await server.close();
