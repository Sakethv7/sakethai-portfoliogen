import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

// One opening style for every note: a title line, then plain text (added 2026-11-30).
// The experience case study keeps its role line and is listed in experience.ts, not in publications.
const dir = new URL('../src/content/', import.meta.url);

test('every note opens with a title line, with no byline or summary box', async () => {
  for (const name of await readdir(dir)) {
    if (!name.endsWith('.md') || name === 'enterprise-ai-quality.md') continue;
    const body = await readFile(new URL(name, dir), 'utf8');
    assert.match(body, /^# \S/, `${name} has no title line`);
    assert.doesNotMatch(body, /\*\*In one paragraph\.\*\*/, `${name} has a summary box`);
    const first = body.split('\n').slice(1).find((line) => line.trim());
    assert.doesNotMatch(first, /^\*(?!\*).*·.*\*$/, `${name} has a byline`);
  }
});
