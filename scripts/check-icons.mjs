#!/usr/bin/env node
/**
 * Audits every icon URL referenced by the catalog.
 *
 * The catalog builds devicon URLs through icon(), so broken icons are only visible
 * at runtime. This script expands icon() calls with the pinned devicon version,
 * collects the literal URLs, and checks them all over the network.
 */
import { readFile } from 'node:fs/promises';

const SOURCE = new URL('../src/app/models/architecture.models.ts', import.meta.url);
const CONCURRENCY = 6;
const TIMEOUT_MS = 15_000;

const source = await readFile(SOURCE, 'utf8');

const version = source.match(/DEVICON_VERSION\s*=\s*'([^']+)'/)?.[1];
if (!version) {
  console.error('Could not read DEVICON_VERSION from the catalog.');
  process.exit(1);
}

const urls = new Set();

for (const match of source.matchAll(/icon\('([^']+)'(?:\s*,\s*'([^']+)')?\)/g)) {
  const name = match[1];
  const variant = match[2] ?? 'original';
  urls.add(
    `https://cdn.jsdelivr.net/gh/devicons/devicon@${version}/icons/${name}/${name}-${variant}.svg`
  );
}

for (const match of source.matchAll(/'(https:\/\/[^']+)'/g)) {
  urls.add(match[1]);
}

const queue = [...urls].sort();

async function check(url) {
  try {
    let response = await fetch(url, {
      method: 'HEAD',
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });

    if (response.status === 405) {
      response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    }

    return { url, status: response.status, ok: response.ok };
  } catch (error) {
    return { url, status: 0, ok: false, reason: error.name };
  }
}

const results = [];
let cursor = 0;

async function worker() {
  while (cursor < queue.length) {
    const url = queue[cursor++];
    results.push(await check(url));
  }
}

await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker));
results.sort((a, b) => a.url.localeCompare(b.url));

let broken = 0;

console.log(`Icon check — devicon ${version}\n`);

for (const result of results) {
  if (result.ok) {
    continue;
  }

  broken++;
  const status = result.status || result.reason;
  console.error(`FAIL ${status}  ${result.url}`);
}

if (broken === 0) {
  console.log(`OK  ${results.length} URLs checked, 0 broken`);
} else {
  console.error(`\n${broken} of ${results.length} icon URLs are broken`);
  process.exit(1);
}
