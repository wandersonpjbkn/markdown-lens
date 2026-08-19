/**
 * Enforces the uncertainty protocol (CLAUDE.md §7).
 *
 * A diff may introduce ASSUMPTION, UNVERIFIED, or IMPROVISED markers. What it
 * may not do is introduce one silently: every marker in the diff must also
 * appear in the pull request description, so a reviewer never discovers one by
 * reading the code.
 *
 * In CI the description comes from the GitHub event payload. Run locally with
 * no payload, the script lists what it found and exits 0 — it is a report, not
 * a gate, until there is a pull request to gate.
 */
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const MARKER = /\b(ASSUMPTION|UNVERIFIED|IMPROVISED):\s*(.+)/;

/**
 * Compares on meaning rather than on characters.
 *
 * A pull request description should paraphrase a marker readably, not paste the
 * comment byte for byte. Markers also appear inside prose with backticks and
 * quotes around them. Both sides are reduced to lowercase words so that neither
 * formatting nor rewrapping causes a false failure.
 */
function significantWords(text, count) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2)
    .slice(0, count);
}

function isReported(markerText, body) {
  const words = significantWords(markerText, 8);
  if (words.length === 0) return true;

  const normalisedBody = body
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2)
    .join(' ');

  return normalisedBody.includes(words.join(' '));
}
const BASE = process.env.MARKER_CHECK_BASE ?? 'origin/main';

function addedLines() {
  let diff = '';
  try {
    diff = execSync(`git diff --unified=0 ${BASE}...HEAD -- src tests scripts docs`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    // No base to compare against (a fresh clone, or the first commit).
    // Fall back to scanning the tracked tree so the script still reports.
    diff = execSync(
      'git grep -n -E "(ASSUMPTION|UNVERIFIED|IMPROVISED):" -- src tests scripts docs || true',
      {
        encoding: 'utf8',
      },
    )
      .split('\n')
      .map((line) => `+${line}`)
      .join('\n');
  }

  return diff
    .split('\n')
    .filter((line) => line.startsWith('+') && !line.startsWith('+++'))
    .map((line) => line.slice(1));
}

function pullRequestBody() {
  const eventPath = process.env.GITHUB_EVENT_PATH;
  if (eventPath === undefined) return undefined;
  try {
    const event = JSON.parse(readFileSync(eventPath, 'utf8'));
    return event?.pull_request?.body ?? undefined;
  } catch {
    return undefined;
  }
}

const found = [];
for (const line of addedLines()) {
  const match = MARKER.exec(line);
  if (match !== null) {
    // Strip formatting the marker may be wrapped in when it appears in prose.
    const text = match[2].replace(/^[\s`'"*_:-]+/, '').trim();
    if (text.length > 0) found.push({ kind: match[1], text });
  }
}

if (found.length === 0) {
  console.log('No uncertainty markers introduced.');
  process.exit(0);
}

console.log(`Found ${found.length} uncertainty marker(s):\n`);
for (const marker of found) console.log(`  ${marker.kind}: ${marker.text}`);

const body = pullRequestBody();
if (body === undefined) {
  console.log(
    '\nNo pull request body available. Reporting only.\nEvery marker above must be listed under "Assumptions and unverified claims" when you open the pull request.',
  );
  process.exit(0);
}

const missing = found.filter((marker) => !isReported(marker.text, body));

if (missing.length > 0) {
  console.error('\nThese markers are not reported in the pull request description:\n');
  for (const marker of missing) console.error(`  ${marker.kind}: ${marker.text}`);
  console.error(
    '\nAdd them under a heading "Assumptions and unverified claims" (CLAUDE.md §7). A reviewer must never find one by reading the diff.',
  );
  process.exit(1);
}

console.log('\nEvery marker is reported in the pull request description.');
