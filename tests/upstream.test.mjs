// Integrity of the upstream excerpts: node --test tests/upstream.test.mjs
// Each quoted section must match the hash in manifest.json, and every source must ship its licence.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const sha = (text) => createHash('sha256').update(text, 'utf8').digest('hex');
const skillsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills');

for (const name of ['factory-hillclimb', 'factory-run']) {
  const skill = path.join(skillsDir, name);
  const manifest = JSON.parse(fs.readFileSync(path.join(skill, 'upstream', 'manifest.json'), 'utf8'));
  // Git may check text out with CRLF on Windows; the hashes are of the LF text.
  const read = (file) => fs.readFileSync(path.join(skill, file), 'utf8').replace(/\r\n/g, '\n');

  test(`${name}: every excerpt matches its recorded hash`, () => {
    assert.ok(manifest.excerpts.length > 0);
    const ids = manifest.excerpts.map((e) => e.id);
    assert.equal(new Set(ids).size, ids.length, 'an excerpt id is listed twice in manifest.json');
    for (const e of manifest.excerpts) {
      assert.match(e.original_sha256, /^[0-9a-f]{64}$/, `${e.id}: original_sha256 missing`);
      const text = read(e.file);
      const begin = `<!-- upstream ${e.id} begin -->\n`;
      const start = text.indexOf(begin);
      const end = text.indexOf(`<!-- upstream ${e.id} end -->`);
      assert.ok(start >= 0 && end > start, `${e.id}: markers missing in ${e.file}`);
      const excerpt = text.slice(start + begin.length, end);
      assert.equal(sha(excerpt), e.excerpt_sha256, `${e.id}: text differs from upstream`);
      assert.equal(excerpt.replace(/\n$/, '').split('\n').length, e.lines[1] - e.lines[0] + 1, `${e.id}: wrong range`);
    }
  });

  test(`${name}: every marked excerpt is in the manifest, once`, () => {
    const listed = new Map(manifest.excerpts.map((e) => [e.id, e.file]));
    const seen = { begin: new Set(), end: new Set() };
    for (const file of fs.readdirSync(path.join(skill, 'references'))) {
      const text = read(path.join('references', file));
      for (const [, id, edge] of text.matchAll(/<!-- upstream (\S+) (begin|end) -->/g)) {
        assert.equal(listed.get(id), `references/${file}`, `${file}: ${id} is not in manifest.json for this file`);
        assert.ok(!seen[edge].has(id), `${id}: ${edge} marker appears more than once`);
        seen[edge].add(id);
      }
    }
    assert.equal(seen.begin.size, listed.size, 'an excerpt in manifest.json has no begin marker');
    assert.equal(seen.end.size, listed.size, 'an excerpt in manifest.json has no end marker');
  });

  test(`${name}: every source has its licence and copyright notice`, () => {
    for (const [name, s] of Object.entries(manifest.sources)) {
      const licence = read(s.license_file);
      assert.equal(sha(licence), s.license_sha256, `${name}: licence text differs from the recorded hash`);
      assert.match(licence, s.license === 'MIT' ? /Permission is hereby granted/ : /Apache License/, name);
      assert.ok(licence.includes(s.copyright.replace(/\.$/, '')), `${name}: copyright notice missing`);
      assert.match(s.commit, /^[0-9a-f]{40}$/, `${name}: commit not pinned`);
    }
    for (const e of manifest.excerpts) {
      const source = manifest.sources[e.source];
      assert.ok(source, `${e.id}: unknown source`);
      for (const key of ['repo', 'commit', 'license']) {
        assert.equal(e[key], source[key], `${e.id}: ${key} disagrees with source`);
      }
    }
  });

  test(`${name}: no upstream entry point is shipped inside the skill`, () => {
    const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
      .flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]));
    const skills = walk(skill).filter((f) => path.basename(f) === 'SKILL.md');
    assert.deepEqual(skills, [path.join(skill, 'SKILL.md')]);
  });
}
