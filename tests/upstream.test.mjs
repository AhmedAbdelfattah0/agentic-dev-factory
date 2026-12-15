// Integrity of the upstream excerpts in factory-hillclimb: node --test tests/upstream.test.mjs
// Each quoted section must match the hash in manifest.json, and every source must ship its licence.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const skill = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'factory-hillclimb');
const manifest = JSON.parse(fs.readFileSync(path.join(skill, 'upstream', 'manifest.json'), 'utf8'));
// Git may check text out with CRLF on Windows; the hashes are of the LF text.
const read = (file) => fs.readFileSync(path.join(skill, file), 'utf8').replace(/\r\n/g, '\n');
const sha = (text) => createHash('sha256').update(text, 'utf8').digest('hex');

test('every excerpt matches its recorded hash', () => {
  assert.ok(manifest.excerpts.length > 0);
  for (const e of manifest.excerpts) {
    const text = read(e.file);
    const begin = `<!-- upstream ${e.id} begin -->\n`;
    const start = text.indexOf(begin);
    const end = text.indexOf(`<!-- upstream ${e.id} end -->`);
    assert.ok(start >= 0 && end > start, `${e.id}: markers missing in ${e.file}`);
    assert.equal(sha(text.slice(start + begin.length, end)), e.excerpt_sha256, `${e.id}: text differs from upstream`);
  }
});

test('every marked excerpt is in the manifest', () => {
  const ids = new Set(manifest.excerpts.map((e) => e.id));
  for (const file of fs.readdirSync(path.join(skill, 'references'))) {
    for (const [, id] of read(path.join('references', file)).matchAll(/<!-- upstream (\S+) begin -->/g)) {
      assert.ok(ids.has(id), `${file}: ${id} is not in manifest.json`);
    }
  }
});

test('every source has its licence and copyright notice', () => {
  for (const [name, s] of Object.entries(manifest.sources)) {
    const licence = read(s.license_file);
    assert.match(licence, s.license === 'MIT' ? /Permission is hereby granted/ : /Apache License/, name);
    assert.ok(licence.includes(s.copyright.replace(/\.$/, '')), `${name}: copyright notice missing`);
    assert.match(s.commit, /^[0-9a-f]{40}$/, `${name}: commit not pinned`);
  }
  for (const e of manifest.excerpts) assert.ok(manifest.sources[e.source], `${e.id}: unknown source`);
});

test('no upstream entry point is shipped inside the skill', () => {
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
    .flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]));
  const skills = walk(skill).filter((f) => path.basename(f) === 'SKILL.md');
  assert.deepEqual(skills, [path.join(skill, 'SKILL.md')]);
});
