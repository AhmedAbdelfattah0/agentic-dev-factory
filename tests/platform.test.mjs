// Installer checks that run on Linux, macOS and Windows: node --test tests/platform.test.mjs
// Uses a local copy of this repository as the remote and a throwaway home.
// Needs network access for the two pinned dependencies.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'adf-')));
after(() => fs.rmSync(tmp, { recursive: true, force: true }));

const identity = { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.invalid', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.invalid' };
const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', env: { ...process.env, ...identity } }).trim();

// The "remote": the current files, tagged as a first release.
const src = path.join(tmp, 'src');
const origin = path.join(tmp, 'origin.git');
for (const file of git(repo, 'ls-files', '-co', '--exclude-standard').split('\n')) {
  if (!fs.existsSync(path.join(repo, file))) continue;
  fs.mkdirSync(path.dirname(path.join(src, file)), { recursive: true });
  fs.copyFileSync(path.join(repo, file), path.join(src, file));
}
git(src, 'init', '-q', '-b', 'main');
const release = (tag) => { git(src, 'add', '-A'); git(src, 'commit', '-qm', tag); git(src, 'tag', tag); };
release('v0.1.0-beta.1');
execFileSync('git', ['init', '-q', '--bare', '-b', 'main', origin]);
git(src, 'push', '-q', origin, 'main', 'v0.1.0-beta.1');

const home = path.join(tmp, 'home');
const managed = path.join(home, '.agentic-dev-factory', 'app');
const clone = path.join(tmp, 'clone');
git(tmp, 'clone', '-q', origin, clone);
// os.homedir() reads HOME on Linux and macOS, USERPROFILE on Windows.
const env = { ...process.env, ...identity, HOME: home, USERPROFILE: home, ADF_REPO_URL: origin };
const run = (script, ...args) => spawnSync(process.execPath, [path.join(script, 'scripts', 'cli.mjs'), ...args], { env, encoding: 'utf8' });
const ok = (result) => { assert.equal(result.status, 0, result.stdout + result.stderr); return result.stdout; };
const skill = (agent, name) => path.join(home, agent === 'claude' ? '.claude' : '.agents', 'skills', name);
const points = (link, target) => assert.equal(fs.realpathSync.native(link).toLowerCase(), fs.realpathSync.native(target).toLowerCase());
const exists = (p) => { try { fs.lstatSync(p); return true; } catch { return false; } };

const own = path.join(home, '.claude', 'skills', 'my-own', 'SKILL.md');
fs.mkdirSync(path.dirname(own), { recursive: true });
fs.writeFileSync(own, 'mine');

test('install from a package copy links into the managed clone', () => {
  const pkg = path.join(tmp, 'pkg');
  fs.cpSync(src, pkg, { recursive: true, filter: (p) => path.basename(p) !== '.git' });
  ok(run(pkg, 'install'));
  fs.rmSync(pkg, { recursive: true, force: true });
  for (const agent of ['claude', 'codex']) {
    points(skill(agent, 'factory-run'), path.join(managed, 'skills', 'factory-run'));
    assert.ok(fs.existsSync(path.join(skill(agent, 'factory-security-audit'), 'SKILL.md')));
  }
});

test('repeat install, status and list', () => {
  assert.doesNotMatch(ok(run(managed, 'install')), /^linked/m);
  assert.match(ok(run(managed, 'status')), /10 ok, 0 broken/);
  assert.match(ok(run(managed, 'list')), /factory-run\s+installed: claude, codex/);
});

test('update, then rollback, remove only their own links', () => {
  fs.mkdirSync(path.join(src, 'skills', 'factory-extra'));
  fs.writeFileSync(path.join(src, 'skills', 'factory-extra', 'SKILL.md'), '---\nname: factory-extra\ndescription: t\n---\n');
  release('v0.1.0-beta.2');
  git(src, 'push', '-q', origin, 'main', 'v0.1.0-beta.2');
  ok(run(managed, 'update'));
  assert.ok(fs.existsSync(path.join(skill('claude', 'factory-extra'), 'SKILL.md')));
  ok(run(managed, 'update', '--version', 'v0.1.0-beta.1'));
  assert.ok(!exists(skill('claude', 'factory-extra')));
});

test('switching to a clone replaces the links, and edits show through', () => {
  ok(run(clone, 'install'));
  points(skill('claude', 'factory-run'), path.join(clone, 'skills', 'factory-run'));
  fs.appendFileSync(path.join(clone, 'skills', 'factory-run', 'SKILL.md'), 'local edit\n');
  assert.match(fs.readFileSync(path.join(skill('claude', 'factory-run'), 'SKILL.md'), 'utf8'), /local edit/);
  assert.ok(exists(path.join(managed, 'skills', 'factory-run', 'SKILL.md')), 'the old target keeps its files');
});

test('a link you replaced yourself is not taken over', () => {
  const mine = skill('claude', 'factory-quality');
  fs.unlinkSync(mine);
  fs.symlinkSync(path.join(managed, 'skills', 'factory-quality'), mine, 'junction');
  ok(run(managed, 'install'));
  ok(run(managed, 'uninstall'));
  assert.ok(exists(mine), 'your link stays');
  fs.unlinkSync(mine);
  ok(run(clone, 'install'));
});

test('a managed folder that is a link to your own checkout is refused', () => {
  const other = path.join(tmp, 'home-linked');
  fs.mkdirSync(path.join(other, '.agentic-dev-factory'), { recursive: true });
  fs.symlinkSync(clone, path.join(other, '.agentic-dev-factory', 'app'), 'junction');
  const before = git(clone, 'rev-parse', 'HEAD');
  const pkg = path.join(tmp, 'pkg2');
  fs.cpSync(src, pkg, { recursive: true, filter: (p) => path.basename(p) !== '.git' });
  const result = run(pkg, 'install', '--home', other);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /is a link/);
  assert.equal(git(clone, 'rev-parse', 'HEAD'), before);
});

test('update never moves a folder that replaced the managed clone with a link', () => {
  const other = path.join(tmp, 'home-replaced');
  fs.mkdirSync(other, { recursive: true });
  const pkg = path.join(tmp, 'pkg3');
  fs.cpSync(src, pkg, { recursive: true, filter: (p) => path.basename(p) !== '.git' });
  ok(run(pkg, 'install', '--home', other));
  const app = path.join(other, '.agentic-dev-factory', 'app');
  const mine = path.join(tmp, 'mine');
  fs.renameSync(app, mine);
  fs.symlinkSync(mine, app, 'junction');
  const manifest = path.join(other, '.agentic-dev-factory', 'install.json');
  const before = git(mine, 'rev-parse', 'HEAD');
  const result = run(clone, 'update', '--home', other);
  assert.notEqual(result.status, 0, fs.readFileSync(manifest, 'utf8'));
  assert.match(result.stderr, /is now a link/);
  assert.equal(git(mine, 'rev-parse', 'HEAD'), before);
});

test('Windows: a differently written home still finds its links', { skip: process.platform !== 'win32' }, () => {
  const lower = home[0].toLowerCase() + home.slice(1);
  assert.match(ok(run(clone, 'status', '--home', lower)), / 0 broken/);
  ok(run(clone, 'install', '--home', lower));
  assert.match(ok(run(clone, 'status')), /10 ok, 0 broken/);
});

test('uninstall removes links only, never their targets or your files', () => {
  const replaced = skill('codex', 'factory-vapt');
  fs.unlinkSync(replaced);
  fs.mkdirSync(replaced);
  fs.writeFileSync(path.join(replaced, 'SKILL.md'), 'theirs');
  ok(run(clone, 'uninstall'));
  assert.ok(!exists(skill('claude', 'factory-run')));
  assert.ok(fs.existsSync(path.join(clone, 'skills', 'factory-run', 'SKILL.md')), 'target intact');
  assert.equal(fs.readFileSync(path.join(replaced, 'SKILL.md'), 'utf8'), 'theirs');
  assert.equal(fs.readFileSync(own, 'utf8'), 'mine');
});

test('a name that is taken is refused and nothing is linked', () => {
  const taken = skill('claude', 'factory-review');
  fs.mkdirSync(taken, { recursive: true });
  const result = run(clone, 'install');
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /factory-review/);
  assert.ok(!exists(skill('claude', 'factory-run')));
});
