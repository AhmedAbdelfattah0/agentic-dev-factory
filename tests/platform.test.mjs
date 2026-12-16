// Installer checks that run on Linux, macOS and Windows: node --test tests/platform.test.mjs
// Uses a local copy of this repository as the remote and a throwaway home.
// Needs network access for the five pinned dependencies.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const windows = process.platform === 'win32';
const tmp = fs.realpathSync.native(fs.mkdtempSync(path.join(windows ? process.env.RUNNER_TEMP || os.tmpdir() : '/tmp', 'a-')));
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

const home = path.join(tmp, 'h');
const managed = path.join(home, '.agentic-dev-factory', 'app');
const clone = path.join(tmp, 'clone');
git(tmp, 'clone', '-q', origin, clone);
// os.homedir() reads HOME on Linux and macOS, USERPROFILE on Windows.
const env = { ...process.env, ...identity, HOME: home, USERPROFILE: home, ADF_REPO_URL: origin };
const run = (script, ...args) => spawnSync(process.execPath, [path.join(script, 'scripts', 'cli.mjs'), '--home', home, ...args], { env, encoding: 'utf8' });
const ok = (result) => { assert.equal(result.status, 0, result.stdout + result.stderr); return result.stdout; };
const skill = (agent, name) => path.join(home, agent === 'claude' ? '.claude' : '.agents', 'skills', name);
const points = (link, target) => assert.equal(fs.realpathSync.native(link).toLowerCase(), fs.realpathSync.native(target).toLowerCase());
const exists = (p) => { try { fs.lstatSync(p); return true; } catch { return false; } };
const vendor = path.join(home, '.factory', 'vendor');
const delegates = path.join(vendor, 'delegate-skills');
const pin = 'b61f641b8a84a8be7659de9818cabefbb0e2eefb';
function checkPins(expected = pin) {
  for (const [name, sha] of Object.entries({
    'delegate-skills': expected,
    'security-audit-skill': 'b76cf16b6b6b9d386f37ca15dbc8b4d292c9a7f6',
    'review-skills': '092f8a83cbb781bc35dc43e26fe69841d529b8c5',
    'guard-skills': '95a54f2e366aafa0c2fd5fb7ee7e9c18e6779bee',
    'design-hillclimb': 'b339976333ea47fb85fc8483bb823443a765912c',
  })) assert.equal(git(path.join(vendor, name), 'rev-parse', 'HEAD'), sha, name);
}

const own = path.join(home, '.claude', 'skills', 'my-own', 'SKILL.md');
fs.mkdirSync(path.dirname(own), { recursive: true });
fs.writeFileSync(own, 'mine');

test('install from a package copy links into the managed clone', () => {
  const pkg = path.join(tmp, 'pkg');
  fs.cpSync(src, pkg, { recursive: true, filter: (p) => path.basename(p) !== '.git' });
  assert.doesNotMatch(ok(run(pkg, 'install')), /left global/);
  assert.ok(!exists(path.join(home, '.factory', 'reconcile')));
  checkPins();
  assert.ok(!exists(skill('codex', 'claude-delegate')));
  fs.rmSync(pkg, { recursive: true, force: true });
  for (const agent of ['claude', 'codex']) {
    points(skill(agent, 'factory-run'), path.join(managed, 'skills', 'factory-run'));
    assert.ok(fs.existsSync(path.join(skill(agent, 'factory-security-audit'), 'SKILL.md')));
  }
});

test('repeat install, status and list', () => {
  assert.doesNotMatch(ok(run(managed, 'install')), /^linked/m);
  assert.match(ok(run(managed, 'status')), /12 ok, 0 broken/);
  assert.match(ok(run(managed, 'list')), /factory-run\s+installed: claude, codex/);
});

test('update, then rollback, remove only their own links', () => {
  const cli = path.join(src, 'scripts', 'cli.mjs');
  const other = git(delegates, 'rev-parse', 'HEAD~1');
  fs.writeFileSync(cli, fs.readFileSync(cli, 'utf8').replace(pin, other));
  fs.mkdirSync(path.join(src, 'skills', 'factory-extra'));
  fs.writeFileSync(path.join(src, 'skills', 'factory-extra', 'SKILL.md'), '---\nname: factory-extra\ndescription: t\n---\n');
  release('v0.1.0-beta.2');
  git(src, 'push', '-q', origin, 'main', 'v0.1.0-beta.2');
  ok(run(managed, 'update'));
  checkPins(other);
  assert.ok(fs.existsSync(path.join(skill('claude', 'factory-extra'), 'SKILL.md')));
  ok(run(managed, 'update', '--version', 'v0.1.0-beta.1'));
  checkPins();
  assert.ok(!exists(skill('claude', 'factory-extra')));
});

const claude = 'claude-delegate', codex = 'codex-delegate';
const globalDir = (name) => skill('codex', name);
const alias = (name) => skill('claude', name);
const lock = path.join(home, '.agents', '.skill-lock.json');
const recovery = path.join(home, '.factory', 'reconcile');
const original = { version: 3, other: true, skills: {
  [claude]: { source: 'amElnagdy/delegate-skills', sourceType: 'github', installedAt: 'before', custom: 1 },
  [codex]: { skillFolderHash: '1c4155493ca40d019d332ef9af324ca8e4f0a13b', commit: '6f26ee4d394293df0a29c66a3e613906c69bf685' },
  personal: { untouched: true },
} };
const read = (p) => fs.readFileSync(p, 'utf8');
const writeLock = (data) => fs.writeFileSync(lock, JSON.stringify(data, null, 2) + '\n', { mode: 0o600 });
const readLock = () => JSON.parse(read(lock));
const relay = (name) => path.join(globalDir(name), 'scripts', 'relay.mjs');
const blob = (name, rev, file) => execFileSync('git', ['-C', delegates, 'show', `${rev}:skills/${name}/${file}`]);
function fixture(name, rev) {
  for (const file of git(delegates, 'ls-tree', '-r', '--name-only', `${rev}:skills/${name}`).split('\n')) {
    const dest = path.join(globalDir(name), file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, blob(name, rev, file));
    if (!windows) fs.chmodSync(path.dirname(dest), 0o755);
    if (!windows) fs.chmodSync(dest, 0o644);
  }
}
function checkTree(name, rev, modes = {}, extras = []) {
  const files = git(delegates, 'ls-tree', '-rt', '--name-only', `${rev}:skills/${name}`).split('\n');
  const paths = (dir, prefix = '') => fs.readdirSync(dir, { withFileTypes: true }).flatMap(item => {
    const file = prefix + item.name;
    return item.isDirectory() ? [file, ...paths(path.join(dir, item.name), file + '/')] : [file];
  });
  assert.deepEqual(paths(globalDir(name)).sort(), [...files, ...extras].sort());
  for (const file of files) {
    const p = path.join(globalDir(name), file), s = fs.lstatSync(p);
    const dir = files.some(other => other.startsWith(file + '/'));
    assert.ok(dir ? s.isDirectory() : s.isFile(), file);
    if (!dir) assert.deepEqual(fs.readFileSync(p), blob(name, rev, file), file);
    if (!windows) assert.equal(s.mode & 0o7777, modes[file] ?? (dir ? 0o755 : 0o644), file);
  }
}

test('linked roots and a personal recovery path do not block ordinary link management', () => {
  fs.writeFileSync(recovery, 'personal');
  assert.match(ok(run(managed, 'update', '--version', 'v0.1.0-beta.1')), /reconcile/);
  ok(run(managed, 'uninstall'));
  assert.equal(read(recovery), 'personal');
  fs.unlinkSync(recovery);
  for (const root of ['.claude', '.claude/skills', '.factory']) {
    const p = path.join(home, root), actual = path.join(tmp, 'dotfiles');
    fs.renameSync(p, actual);
    fs.symlinkSync(actual, p, 'junction');
    assert.doesNotMatch(ok(run(managed, 'install', '--version', 'v0.1.0-beta.1')), /left global/);
    points(skill('claude', 'factory-run'), path.join(managed, 'skills', 'factory-run'));
    ok(run(managed, 'uninstall'));
    assert.ok(!exists(skill('claude', 'factory-run')));
    points(p, actual);
    fs.unlinkSync(p);
    fs.renameSync(actual, p);
  }
  ok(run(managed, 'install', '--version', 'v0.1.0-beta.1'));
});

for (const phase of ['prepare', 'rename']) test(`a lock conflict during ${phase} unwinds the install, not the concurrent edit`, () => {
  for (const [name, rev] of [[claude, 'f36c3db'], [codex, '6667ba9']]) {
    fixture(name, rev);
    if (!exists(alias(name))) fs.symlinkSync(windows ? globalDir(name) : `../../.agents/skills/${name}`, alias(name), windows ? 'junction' : 'dir');
  }
  writeLock(original);
  const manifest = path.join(home, '.agentic-dev-factory', 'install.json');
  const before = read(manifest);
  const concurrent = { ...original, personalChange: true };
  const agentFiles = fs.readdirSync(path.dirname(lock)).sort();
  const hook = path.join(tmp, 'writer.cjs');
  fs.writeFileSync(hook, `const fs = require('node:fs'), lock = ${JSON.stringify(lock)};
    const method = '${phase}' === 'prepare' ? 'writeFileSync' : 'renameSync', original = fs[method];
    fs[method] = function(from, ...args) {
      if (String(from).startsWith(lock + '.')) {
        fs[method] = original;
        fs.writeFileSync(lock, JSON.stringify(${JSON.stringify(concurrent)}, null, 2) + '\\n');
      }
      return original(from, ...args);
    };`);
  env.NODE_OPTIONS = `--require="${hook.replaceAll('\\', '/')}"`;
  let result;
  try { result = run(managed, 'update'); } finally { delete env.NODE_OPTIONS; }
  assert.notEqual(result.status, 0);
  assert.match(result.stdout, /moved delegate-skills/);
  assert.match(result.stderr, /conflict/);
  checkPins();
  assert.equal(read(manifest), before);
  for (const [p, dest] of Object.entries(JSON.parse(before).links)) points(p, dest);
  assert.deepEqual(readLock(), concurrent);
  assert.deepEqual(fs.readdirSync(path.dirname(lock)).sort(), agentFiles);
  checkTree(claude, 'f36c3db');
  checkTree(codex, '6667ba9');
  writeLock(original);
});

test('a file arriving during the swap stays alongside the restored original', () => {
  const hook = path.join(tmp, 'arrival.cjs');
  const extra = path.join(globalDir(claude), 'personal');
  fs.writeFileSync(hook, `const fs = require('node:fs'), rename = fs.renameSync;
    fs.renameSync = function(from, to) {
      if (to.includes('claude-delegate-old')) {
        fs.renameSync = rename;
        fs.writeFileSync(${JSON.stringify(extra)}, 'mine');
      }
      return rename(from, to);
    };`);
  const result = spawnSync(process.execPath, ['--require', hook, path.join(clone, 'scripts', 'cli.mjs'), 'install', '--home', home], { env, encoding: 'utf8' });
  assert.notEqual(result.status, 0);
  assert.equal(read(extra), 'mine');
  checkTree(claude, 'f36c3db', {}, ['personal']);
  fs.unlinkSync(extra);
});

test('failure publishing the manifest restores both folders and the lock byte for byte', () => {
  const manifest = path.join(home, '.agentic-dev-factory', 'install.json');
  const before = read(lock), installed = read(manifest);
  const hook = path.join(tmp, 'fail-save.cjs');
  fs.writeFileSync(hook, `const fs = require('node:fs'), rename = fs.renameSync;
    fs.renameSync = function(from, to) {
      if (to === ${JSON.stringify(manifest)} && fs.readFileSync(${JSON.stringify(lock)}, 'utf8') !== ${JSON.stringify(before)}) {
        fs.renameSync = rename;
        throw Error('manifest write failed after lock change');
      }
      return rename(from, to);
    };`);
  const result = spawnSync(process.execPath, ['--require', hook, path.join(clone, 'scripts', 'cli.mjs'), 'install', '--home', home], { env, encoding: 'utf8' });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /manifest write failed after lock change/);
  assert.equal(read(lock), before);
  assert.equal(read(manifest), installed);
  checkTree(claude, 'f36c3db');
  checkTree(codex, '6667ba9');
});

test('a conflict compensating one delegate does not strand the other folder or lock', () => {
  const hook = path.join(tmp, 'drift.cjs');
  fs.writeFileSync(hook, `const fs = require('node:fs'), rename = fs.renameSync;
    fs.renameSync = function(from, to) {
      if (to === ${JSON.stringify(path.join(home, '.agentic-dev-factory', 'install.json'))}) {
        fs.renameSync = rename;
        fs.appendFileSync(${JSON.stringify(relay(codex))}, 'personal');
        throw Error('save failed');
      }
      return rename(from, to);
    };`);
  const failed = spawnSync(process.execPath, ['--require', hook, path.join(clone, 'scripts', 'cli.mjs'), 'install', '--home', home], { env, encoding: 'utf8' });
  assert.notEqual(failed.status, 0);
  assert.match(failed.stderr, /codex-delegate-old/);
  assert.match(read(relay(codex)), /personal$/);
  checkTree(claude, 'f36c3db');
  const record = path.join(recovery, `${codex}.json`);
  assert.ok(failed.stderr.includes(record));
  const post = JSON.parse(read(record)).at(-1).after.entry;
  assert.equal(post.commit, pin);
  assert.equal(post.skillFolderHash, git(delegates, 'rev-parse', `${pin}:skills/${codex}`));
  assert.deepEqual(readLock(), { ...original, skills: { ...original.skills, [codex]: post } });
  fs.writeFileSync(relay(codex), blob(codex, pin, 'scripts/relay.mjs'));
  assert.match(ok(run(managed, 'uninstall')), /recovered interrupted transition/);
  checkTree(codex, '6667ba9');
  assert.deepEqual(readLock(), original);
});

test('only the creator releases the home lock; handover rewrites only its own record', () => {
  const code = read(path.join(repo, 'scripts', 'cli.mjs'));
  assert.equal(code.match(/['"]install\.lock['"]/g)?.length, 1);
  const mutations = code.match(/fs\.(?:rename|unlink|rm)(?:Sync)?\([^;]*(?:mutex|install\.lock)[^;]*;/g);
  assert.deepEqual(mutations, ['fs.unlinkSync(mutex);']);
  assert.match(code, /function releaseHome\(\) \{[^}]*if \(same\(readRecord\(mutex\), owned\)\) fs\.unlinkSync\(mutex\)/);
  assert.deepEqual(code.match(/replaceRecord\(mutex,.*$/gm), ['replaceRecord(mutex, owned, JSON.stringify(owner));']);
});

function checkProcedure(message, mutex) {
  assert.ok(message.includes('Factory cannot prove that no command (including Git it started) is still running. ' +
    'Wait for all Factory commands and their Git subprocesses to finish on every host sharing this home. ' +
    'If in doubt, restart all affected machines. If you cannot confirm all writers have stopped, leave the lock in place. ' +
    `Only after confirmation, delete ${mutex} and run again`), message);
  assert.doesNotMatch(message, /git or node|appears alive|listed PIDs not found|delegate-skills|claude-delegate|codex-delegate/);
  assert.ok(!message.includes(vendor), message);
}

test('unreadable or malformed holders still give the same safe recovery procedure', () => {
  const isolated = path.join(tmp, 'diagnostics');
  const mutex = path.join(isolated, '.agentic-dev-factory', 'install.lock');
  fs.mkdirSync(path.dirname(mutex), { recursive: true });
  const invalid = { toString: null, valueOf: null };
  for (const raw of ['', '{', JSON.stringify({ host: invalid, pids: [invalid], started: invalid }),
    JSON.stringify({ host: 42, pids: ['1'], started: '2026-01-01' })]) {
    fs.writeFileSync(mutex, raw);
    for (const command of ['install', 'update', 'uninstall']) {
      const result = run(clone, command, '--home', isolated);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /host: unknown, PIDs: unknown, started: unknown/);
      checkProcedure(result.stderr, mutex);
      assert.equal(read(mutex), raw);
    }
  }
});

test('foreign reservations survive every command and a replacement survives creator exit', () => {
  const mutex = path.join(path.dirname(managed), 'install.lock');
  const foreign = JSON.stringify({ host: 'elsewhere', pids: [42], started: 1 });
  fs.writeFileSync(mutex, foreign, { flag: 'wx' });
  for (const command of ['install', 'update', 'uninstall', 'status', 'list', 'check']) {
    const result = run(clone, command);
    if (['install', 'update', 'uninstall'].includes(command)) {
      assert.equal(result.status, 1);
      assert.match(result.stderr, /host: elsewhere, PIDs: 42, started: 1970-01-01T00:00:00\.001Z/);
      checkProcedure(result.stderr, mutex);
    } else ok(result);
    assert.equal(read(mutex), foreign, command);
  }
  fs.unlinkSync(mutex);
  const hook = path.join(tmp, 'foreign.cjs');
  fs.writeFileSync(hook, `process.on('exit', () => {
    const fs = require('node:fs'), file = ${JSON.stringify(mutex)};
    require('node:assert/strict').equal(JSON.parse(fs.readFileSync(file)).pid, process.pid);
    fs.writeFileSync(file, ${JSON.stringify(foreign)});
  });`);
  ok(spawnSync(process.execPath, ['--require', hook, path.join(clone, 'scripts', 'cli.mjs'), 'uninstall', '--home', home], { env, encoding: 'utf8' }));
  assert.equal(read(mutex), foreign);
  fs.unlinkSync(mutex);
  ok(run(clone, 'uninstall'));
  assert.ok(!exists(mutex));
});

test('only unreferenced generated staging directories are swept', () => {
  const isolated = path.join(tmp, 'orphan');
  const base = path.join(isolated, '.factory', 'reconcile');
  fs.mkdirSync(base, { recursive: true });
  const orphan = fs.mkdtempSync(path.join(base, '.stage-'));
  const kept = fs.mkdtempSync(path.join(base, '.stage-'));
  fs.writeFileSync(path.join(base, 'other.pending.json'), JSON.stringify({ stage: path.join(kept, claude) }));
  fs.mkdirSync(path.join(base, '.stage-abcdefg'));
  fs.writeFileSync(path.join(base, '.stage-123456'), 'mine');
  fs.symlinkSync(kept, path.join(base, '.stage-abcdef'), windows ? 'junction' : 'dir');
  const before = fs.readdirSync(base).filter(p => p !== path.basename(orphan));
  assert.ok(ok(run(clone, 'uninstall', '--home', isolated)).includes(orphan));
  assert.deepEqual(fs.readdirSync(base), before);
});

test('a live swap is protected and a dead reservation needs explicit removal before recovery', { skip: windows }, () => {
  const hook = path.join(tmp, 'interrupt.cjs');
  fs.writeFileSync(hook, `const fs = require('node:fs'), rename = fs.renameSync;
    fs.renameSync = function(from, to) {
      rename(from, to);
      if (to.includes('claude-delegate-old/') && !fs.readdirSync(${JSON.stringify(globalDir(claude))}).length) {
        const second = require('node:child_process').spawnSync(process.execPath, process.argv.slice(1), { encoding: 'utf8' });
        require('node:assert/strict').equal(second.status, 1);
        console.log(second.stderr);
        process.kill(process.pid, 'SIGTERM');
      }
    };`);
  const failed = spawnSync(process.execPath, ['--require', hook, path.join(clone, 'scripts', 'cli.mjs'), 'install', '--home', home], { env, encoding: 'utf8' });
  assert.equal(failed.signal, 'SIGTERM', failed.stderr);
  const base = path.dirname(managed);
  const mutex = path.join(base, 'install.lock');
  const owner = JSON.parse(read(mutex));
  assert.deepEqual(owner.pids, [failed.pid]);
  assert.equal(owner.host, os.hostname());
  assert.ok(failed.stdout.includes(`host: ${owner.host}, PIDs: ${failed.pid}, started: ${new Date(owner.started).toISOString()}`));
  checkProcedure(failed.stdout, mutex);
  const refused = run(clone, 'install');
  assert.equal(refused.status, 1);
  checkProcedure(refused.stderr, mutex);
  assert.deepEqual(JSON.parse(read(mutex)), owner);
  assert.ok(!exists(path.join(base, 'install.json')));
  assert.ok(!exists(skill('claude', 'factory-run')));
  assert.deepEqual(readLock(), original);
  const pending = JSON.parse(read(path.join(recovery, `${claude}.pending.json`)));
  assert.deepEqual(fs.readFileSync(path.join(`${pending.stage}-old`, 'SKILL.md')), blob(claude, 'f36c3db', 'SKILL.md'));
  assert.deepEqual(fs.readdirSync(recovery).filter(p => p.startsWith('.stage-')), [path.basename(path.dirname(pending.stage))]);
  assert.deepEqual(fs.readdirSync(globalDir(claude)), []);
  fs.unlinkSync(mutex);
  const restarted = ok(run(clone, 'install'));
  assert.match(restarted, /recovered interrupted transition/);
  checkTree(claude, pin);
  ok(run(clone, 'uninstall'));
  checkTree(claude, 'f36c3db');
  assert.deepEqual(readLock(), original);
  assert.deepEqual(fs.readdirSync(recovery), []);
  writeLock(original);
});

for (const committed of [false, true]) test(`interruption ${committed ? 'between marker removals' : 'before manifest publication'} respects the enclosing commit`, () => {
  // Start with a complete prior manifest and no global transitions.
  env.GIT_ALLOW_PROTOCOL = 'file';
  try { assert.match(ok(run(clone, 'install')), /could not refresh delegate history; left unchanged/); }
  finally { delete env.GIT_ALLOW_PROTOCOL; }
  const hook = path.join(tmp, 'boundary.cjs');
  fs.writeFileSync(hook, `const fs = require('node:fs'), method = '${committed ? 'unlinkSync' : 'renameSync'}', original = fs[method];
    fs[method] = function(from, to) {
      if (to === ${JSON.stringify(path.join(home, '.agentic-dev-factory', 'install.json'))}) process.exit(72);
      original(from, to);
      if (from.endsWith('.pending.json')) process.exit(72);
    };`);
  const failed = spawnSync(process.execPath, ['--require', hook, path.join(clone, 'scripts', 'cli.mjs'), 'install', '--home', home], { env, encoding: 'utf8' });
  assert.equal(failed.status, 72, failed.stderr);
  assert.equal(fs.readdirSync(recovery).filter(p => p.endsWith('.pending.json')).length, committed ? 1 : 2);
  const published = read(lock);
  if (!committed) {
    const edited = JSON.parse(published);
    edited.skills[claude].source = 'personal';
    fs.writeFileSync(lock, JSON.stringify(edited));
    const output = ok(run(clone, 'install'));
    assert.match(output, /lock drift/);
    assert.ok(output.includes(path.join(recovery, `${claude}.pending.json`)));
    checkTree(claude, pin);
    assert.deepEqual(readLock(), edited);
    fs.writeFileSync(lock, published);
  }
  // No history refresh is possible on restart: a rollback cannot be masked by a second swap.
  env.GIT_ALLOW_PROTOCOL = 'file';
  let output;
  try { output = ok(run(clone, 'install')); } finally { delete env.GIT_ALLOW_PROTOCOL; }
  if (committed) assert.doesNotMatch(output, /could not refresh|recovered interrupted/);
  else assert.match(output, /could not refresh delegate history; left unchanged/);
  checkTree(claude, committed ? pin : 'f36c3db');
  checkTree(codex, committed ? pin : '6667ba9');
  assert.equal(read(lock), committed ? published : JSON.stringify(original, null, 2) + '\n');
  ok(run(clone, 'uninstall'));
  assert.deepEqual(fs.readdirSync(recovery), []);
  assert.deepEqual(readLock(), original);
});

test('group-writable files match Git and read-only directories regain their modes after restore', { skip: windows }, () => {
  const scripts = path.dirname(relay(claude));
  const mask = process.umask(0o002);
  try {
    fs.unlinkSync(relay(claude));
    fs.writeFileSync(relay(claude), blob(claude, 'f36c3db', 'scripts/relay.mjs'));
    fs.chmodSync(scripts, 0o555);
    ok(run(clone, 'install'));
    checkTree(claude, pin);
    ok(run(clone, 'uninstall'));
    checkTree(claude, 'f36c3db', { scripts: 0o555, 'scripts/relay.mjs': 0o664 });
  } finally {
    process.umask(mask);
    fs.chmodSync(scripts, 0o755);
    fs.chmodSync(relay(claude), 0o644);
  }
});

for (const value of ['large integer', 'invalid UTF-8']) test(`a lock with ${value} stays byte-identical`, () => {
  const raw = Buffer.from(JSON.stringify(original, null, 2).replace('true', value === 'large integer' ? '9007199254740993' : '"@"') + '\n');
  if (value === 'invalid UTF-8') raw[raw.indexOf('@')] = 0xff;
  fs.writeFileSync(lock, raw);
  assert.match(ok(run(clone, 'install')), /unmanaged lock/);
  checkTree(claude, pin);
  assert.deepEqual(fs.readFileSync(lock), raw);
  ok(run(clone, 'uninstall'));
  assert.deepEqual(fs.readFileSync(lock), raw);
});

test('compact v3 provenance still vetoes a fork and an unknown commit', () => {
  const raw = JSON.stringify({ version: 3, skills: { [claude]: { source: 'someone/fork' }, [codex]: { commit: 'unknown' } } });
  fs.writeFileSync(lock, raw);
  ok(run(clone, 'install'));
  checkTree(claude, 'f36c3db');
  checkTree(codex, '6667ba9');
  ok(run(clone, 'uninstall'));
  assert.equal(read(lock), raw);
});

test('a changed compact entry blocks undo and reports the retained backup', () => {
  fs.writeFileSync(lock, JSON.stringify(original));
  ok(run(clone, 'install'));
  checkTree(codex, pin);
  const edited = structuredClone(original);
  edited.skills[codex].commit = 'newer';
  fs.writeFileSync(lock, JSON.stringify(edited));
  const output = ok(run(clone, 'uninstall'));
  const backup = path.join(recovery, `${codex}.json`);
  assert.match(output, /folder or lock drift/);
  assert.ok(output.includes(backup) && exists(backup));
  assert.equal(read(lock), JSON.stringify(edited));
  checkTree(codex, pin);
  checkTree(claude, 'f36c3db');
  fs.writeFileSync(lock, JSON.stringify(original));
  ok(run(clone, 'install'));
  ok(run(clone, 'uninstall'));
  checkTree(codex, '6667ba9');
});

test('update reconciles both aliases, retains original lock fields and restores on final uninstall only', () => {
  writeLock({ version: 3, skills: { [claude]: { source: 'other' }, [codex]: { source: 'other' } } });
  ok(run(managed, 'install', '--version', 'v0.1.0-beta.1'));
  writeLock(original);
  const ino = fs.statSync(globalDir(claude)).ino;
  const link = fs.readlinkSync(alias(claude));
  assert.match(ok(run(managed, 'update', '--version', 'v0.1.0-beta.1')), /reconciled/);
  const updated = readLock();
  for (const name of [claude, codex]) {
    checkTree(name, pin);
    points(alias(name), globalDir(name));
    assert.equal(updated.skills[name].skillFolderHash, git(delegates, 'rev-parse', `${pin}:skills/${name}`));
    assert.ok(updated.skills[name].updatedAt);
  }
  assert.equal(updated.skills[codex].commit, pin);
  assert.ok(!('commit' in updated.skills[claude]));
  assert.equal(updated.skills[claude].custom, 1);
  assert.equal(fs.statSync(globalDir(claude)).ino, ino);
  assert.equal(fs.readlinkSync(alias(claude)), link);
  if (!windows) assert.equal(fs.statSync(lock).mode & 0o777, 0o600);
  assert.doesNotMatch(ok(run(managed, 'install')), /already pinned/);
  assert.deepEqual(readLock(), updated);
  fs.unlinkSync(alias(claude));
  fs.symlinkSync(link, alias(claude), windows ? 'junction' : 'dir');
  ok(run(managed, 'uninstall', '--agent', 'claude'));
  checkTree(claude, pin);
  writeLock({ ...updated, newField: true });
  ok(run(managed, 'uninstall'));
  assert.deepEqual(readLock(), { ...original, newField: true });
  checkTree(claude, 'f36c3db');
  checkTree(codex, '6667ba9');
});

// Change the real lock on the first outgoing rename, after the preflight read.
// An atomic replacement here is before publication, not inside the final rename.
const conflicts = ['unrelated', 'target', 'replacement'];
function concurrentWriter(scenario) {
  return `const fs = require('node:fs'), rename = fs.renameSync;
    const lock = ${JSON.stringify(lock)}, folder = ${JSON.stringify(globalDir(claude))};
    function editEntry() {
      const data = JSON.parse(fs.readFileSync(lock));
      data.skills[${JSON.stringify(scenario === 'unrelated' ? 'personal' : claude)}].source = 'personal';
      fs.writeFileSync(lock, JSON.stringify(data, null, 2) + '\\n');
    }
    function duringRestore(from, to) {
      if (require('node:path').dirname(from) === folder) {
        fs.renameSync = rename;
        if (${scenario === 'replacement'}) {
          fs.copyFileSync(lock, lock + '.external');
          rename(lock + '.external', lock);
        } else editEntry();
        fs.writeFileSync(lock + '.writer', JSON.stringify({ ino: fs.statSync(lock).ino,
          files: fs.readdirSync(require('node:path').dirname(lock)).sort() }));
      }
      rename(from, to);
    }`;
}

function checkRefusal(result, scenario, before, label) {
  const expected = structuredClone(before);
  if (scenario !== 'replacement') expected.skills[scenario === 'target' ? claude : 'personal'].source = 'personal';
  assert.equal(read(lock), JSON.stringify(expected, null, 2) + '\n', label);
  const writer = JSON.parse(read(lock + '.writer'));
  assert.equal(fs.statSync(lock).ino, writer.ino, label);
  fs.unlinkSync(lock + '.writer');
  assert.deepEqual(fs.readdirSync(path.dirname(lock)).sort(), writer.files, label);
  assert.match(result.stdout + result.stderr, /conflict/, label);
  checkBackup(result, label);
}

function checkBackup(result, label) {
  assert.equal(result.status, 1, label + result.stderr);
  const marker = path.join(recovery, `${claude}.pending.json`);
  const { stage } = JSON.parse(read(marker));
  const message = result.stdout + result.stderr;
  assert.match(message, /kept backup:/, label);
  for (const file of [marker, `${stage}-old`, path.join(recovery, `${claude}.json`)]) assert.ok(message.includes(file), message);
  assert.ok(exists(stage) && exists(`${stage}-old`), label);
}

test('refused forward publication and reverse restart preserve the prior tree and concurrent lock', () => {
  const before = read(lock), baseline = readLock();
  baseline.skills[codex] = { source: 'independent' };
  const hook = path.join(tmp, 'publication.cjs');
  const manifest = path.join(path.dirname(managed), 'install.json');
  const hooked = command => spawnSync(process.execPath, ['--require', hook, path.join(clone, 'scripts', 'cli.mjs'), command, '--home', home], { env, encoding: 'utf8' });
  for (const route of ['reverse restart', 'forward']) {
    for (const scenario of conflicts) {
      const label = `${route}: ${scenario}`;
      writeLock(baseline);
      if (route === 'reverse restart') {
        ok(run(managed, 'install', '--version', 'v0.1.0-beta.1'));
        checkTree(claude, pin);
        // Interrupt a real uninstall after restoring the original folder and
        // lock, before removing its manifest. Restart must undo that restore.
        fs.writeFileSync(hook, `const fs = require('node:fs'), remove = fs.rmSync;
          fs.rmSync = function(file, ...args) {
            if (file === ${JSON.stringify(manifest)}) process.exit(72);
            return remove(file, ...args);
          };`);
        assert.equal(hooked('uninstall').status, 72, label);
        assert.ok(exists(manifest));
        assert.deepEqual(readLock(), baseline);
      }
      checkTree(claude, 'f36c3db');
      fs.writeFileSync(hook, concurrentWriter(scenario) + '\nfs.renameSync = duringRestore;');
      const result = hooked(route === 'forward' ? 'install' : 'uninstall');
      assert.ok(exists(lock + '.writer'), label + result.stdout + result.stderr);
      checkTree(claude, 'f36c3db');
      checkRefusal(result, scenario, baseline, label);
      writeLock(baseline);
      assert.match(ok(run(managed, 'uninstall')), /recovered interrupted transition/);
      assert.deepEqual(fs.readdirSync(recovery), [], label);
      checkTree(claude, 'f36c3db');
      assert.deepEqual(readLock(), baseline);
    }
  }
  fs.writeFileSync(lock, before);
});

test('a lock rename error reverses the tree only when publication was definitely refused', () => {
  const hook = path.join(tmp, 'rename-error.cjs');
  const before = read(lock);
  for (const phase of ['before', 'after', 'published edit']) {
    fs.writeFileSync(hook, `const fs = require('node:fs'), rename = fs.renameSync;
      fs.renameSync = function(from, to) {
        if (to !== ${JSON.stringify(lock)}) return rename(from, to);
        fs.renameSync = rename;
        if (${phase !== 'before'}) rename(from, to);
        if (${phase === 'published edit'}) {
          const data = JSON.parse(fs.readFileSync(to));
          data.skills.personal.source = 'personal';
          fs.writeFileSync(to, JSON.stringify(data, null, 2) + '\\n');
        } else throw Error('lock rename failed ${phase}');
      };`);
    const result = spawnSync(process.execPath, ['--require', hook, path.join(clone, 'scripts', 'cli.mjs'), 'install', '--home', home], { env, encoding: 'utf8' });
    checkBackup(result, phase);
    assert.match(result.stderr, phase === 'published edit' ? /conflict/ : /lock rename failed/);
    checkTree(claude, phase === 'before' ? 'f36c3db' : pin);
    const expected = JSON.parse(before);
    if (phase === 'published edit') expected.skills.personal.source = 'personal';
    if (phase === 'before') assert.equal(read(lock), before);
    else {
      assert.equal(readLock().skills[claude].skillFolderHash, git(delegates, 'rev-parse', `${pin}:skills/${claude}`));
      assert.deepEqual(readLock().skills.personal, expected.skills.personal);
    }
    assert.match(ok(run(clone, 'uninstall')), /recovered interrupted transition/);
    assert.deepEqual(readLock(), expected);
    checkTree(claude, 'f36c3db');
    assert.deepEqual(fs.readdirSync(recovery), []);
  }
  fs.writeFileSync(lock, before);
});

test('every restore path preserves drift and repairs clean and interrupted swaps exactly', () => {
  const cli = path.join(src, 'scripts', 'cli.mjs'), current = read(cli);
  fs.writeFileSync(cli, `console.log('legacy entered'); process.exit(73);`);
  release('matrix-legacy');
  git(src, 'push', '-q', origin, 'matrix-legacy');
  fs.writeFileSync(cli, current);
  const hook = path.join(tmp, 'matrix.cjs');
  const manifest = path.join(path.dirname(managed), 'install.json');
  const record = path.join(recovery, `${claude}.json`);
  const marker = path.join(recovery, `${claude}.pending.json`);
  const before = read(lock);
  const baseline = readLock();
  baseline.skills[codex] = { source: 'independent' };
  writeLock(baseline);
  const bytes = read(lock);
  for (const route of ['compensation', 'restart', 'uninstall', 'handover']) {
    for (const scenario of ['lock', ...conflicts, 'folder', 'partial', 'clean']) {
      const label = `${route}: ${scenario}`;
      const pending = route === 'compensation' || route === 'restart' || scenario === 'partial';
      const late = conflicts.includes(scenario);
      const drift = scenario === 'lock' || late || scenario === 'folder';
      // Establish a manifest without reconciling, then interrupt the next
      // install either during evacuation or immediately before its receipt.
      env.GIT_ALLOW_PROTOCOL = 'file';
      try { ok(run(managed, 'install', '--version', 'v0.1.0-beta.1')); }
      finally { delete env.GIT_ALLOW_PROTOCOL; }
      fs.writeFileSync(hook, `${concurrentWriter(scenario)}
        fs.renameSync = function(from, to) {
          const partial = ${scenario === 'partial'};
          if (partial) rename(from, to);
          if (partial ? to.includes('claude-delegate-old') && !fs.readdirSync(folder).length : to === ${JSON.stringify(manifest)}) {
            fs.renameSync = ${late} ? duringRestore : rename;
            if (${scenario === 'lock'}) editEntry();
            if (${scenario === 'folder'}) fs.appendFileSync(${JSON.stringify(relay(claude))}, 'personal');
            if (${route === 'compensation'}) throw Error('matrix failure');
            if (${pending}) process.exit(72);
          }
          if (!partial) rename(from, to);
        };
        if (process.env.MATRIX_RESTORE) fs.renameSync = duringRestore;`);
      env.NODE_OPTIONS = `--require="${hook.replaceAll('\\', '/')}"`;
      let result;
      try { result = run(managed, 'install'); } finally { delete env.NODE_OPTIONS; }
      assert.equal(result.status, route === 'compensation' ? 1 : pending ? 72 : 0, label + result.stderr);
      if (route === 'compensation') assert.match(result.stderr, /matrix failure/);
      const restore = (...args) => {
        if (!late) return run(managed, ...args);
        env.NODE_OPTIONS = `--require="${hook.replaceAll('\\', '/')}"`;
        env.MATRIX_RESTORE = '1';
        try { return run(managed, ...args); } finally { delete env.NODE_OPTIONS; delete env.MATRIX_RESTORE; }
      };
      if (route === 'restart') {
        env.GIT_ALLOW_PROTOCOL = 'file';
        try { result = restore('install'); } finally { delete env.GIT_ALLOW_PROTOCOL; }
        assert.equal(result.status, late ? 1 : 0, label + result.stderr);
      } else if (route === 'uninstall') {
        result = restore('uninstall');
        assert.equal(result.status, late ? 1 : 0, label + result.stderr);
      } else if (route === 'handover') {
        result = restore('update', '--version', 'matrix-legacy');
        assert.equal(result.status, late ? 1 : 73, label + result.stderr);
        assert.equal(result.stdout.includes('legacy entered'), !late);
      }
      if (drift) {
        assert.ok((result.stdout + result.stderr).includes(pending ? marker : record), label);
        const post = JSON.parse(read(record)).at(-1).after;
        const expected = structuredClone(baseline);
        expected.skills[claude] = structuredClone(post.entry);
        if (scenario === 'lock') expected.skills[claude].source = 'personal';
        if (late) checkRefusal(result, scenario, expected, label);
        else assert.equal(read(lock), JSON.stringify(expected, null, 2) + '\n', label);
        const pinned = blob(claude, pin, 'scripts/relay.mjs');
        assert.equal(read(relay(claude)), pinned.toString() + (scenario === 'folder' ? 'personal' : ''), label);
        // Resolve the edit and let normal recovery consume the kept backup.
        if (scenario === 'folder') fs.writeFileSync(relay(claude), pinned);
        checkTree(claude, pin);
        writeLock({ ...baseline, skills: { ...baseline.skills, [claude]: post.entry } });
        if (route === 'uninstall') ok(run(managed, 'install', '--version', 'v0.1.0-beta.1'));
        ok(run(managed, 'uninstall'));
      }
      checkTree(claude, 'f36c3db');
      assert.equal(read(lock), bytes, label);
      assert.deepEqual(fs.readdirSync(recovery), [], label);
    }
  }
  fs.writeFileSync(lock, before);
});

test('legacy rollback commits restoration before handover even when the child fails', () => {
  const before = read(lock);
  ok(run(managed, 'install', '--version', 'v0.1.0-beta.1'));
  const cli = path.join(src, 'scripts', 'cli.mjs');
  const current = read(cli);
  const legacy = git(repo, 'show', '92941b3:scripts/cli.mjs').replace(/^#!.*\n/, '');
  fs.writeFileSync(cli, `import probe from 'node:fs';
    if (process.argv.includes('update')) {
      const owner = JSON.parse(probe.readFileSync(${JSON.stringify(path.join(path.dirname(managed), 'install.lock'))}));
      if (owner.pids[0] !== process.ppid || owner.pids[1] !== process.pid) throw Error('child not reserved');
      if (probe.readdirSync(${JSON.stringify(recovery)}).some(p => p.endsWith('.json')) ||
          probe.readFileSync(${JSON.stringify(lock)}, 'utf8') !== ${JSON.stringify(before)}) throw Error('restore not committed');
    }
    ${legacy}`);
  release('legacy');
  git(src, 'push', '-q', origin, 'legacy');
  fs.writeFileSync(cli, current);
  const collision = skill('claude', 'factory-extra');
  fs.mkdirSync(collision);
  const failed = run(managed, 'update', '--version', 'legacy');
  assert.notEqual(failed.status, 0);
  assert.match(failed.stderr, /factory-extra/);
  checkTree(codex, '6667ba9');
  checkTree(claude, 'f36c3db');
  assert.equal(read(lock), before);
  assert.deepEqual(fs.readdirSync(recovery), []);
  fs.rmdirSync(collision);
  assert.match(ok(run(managed, 'install')), /reconciled/);
  const edit = path.join(globalDir(claude), 'personal');
  fs.writeFileSync(edit, 'keep');
  ok(run(managed, 'uninstall'));
  fs.unlinkSync(edit);
  fs.mkdirSync(collision);
  const noManifest = run(managed, 'install', '--version', 'legacy');
  assert.match(noManifest.stderr, /factory-extra/);
  assert.equal(noManifest.status, 1);
  checkTree(claude, 'f36c3db');
  assert.ok(!exists(path.join(path.dirname(managed), 'install.json')));
  assert.match(ok(run(managed, 'status')), /not installed/);
  fs.rmdirSync(collision);
  ok(run(managed, 'install', '--version', 'v0.1.0-beta.1'));
  ok(run(managed, 'update', '--version', 'legacy'));
  checkTree(codex, '6667ba9');
  checkTree(claude, 'f36c3db');
  assert.deepEqual(readLock(), { ...original, newField: true });
  ok(run(managed, 'uninstall'));
});

test('rollback restores a previously pinned global but never downgrades an independent newer one', () => {
  const cli = path.join(src, 'scripts', 'cli.mjs');
  const current = read(cli);
  const old = git(delegates, 'rev-parse', 'f36c3db');
  fs.writeFileSync(cli, current.replace(git(delegates, 'rev-parse', `${pin}~1`), old));
  release('prior');
  git(src, 'push', '-q', origin, 'prior');
  fs.writeFileSync(cli, current);
  fixture(codex, pin);
  writeLock(original);
  ok(run(managed, 'install', '--version', 'prior'));
  checkPins(old);
  checkTree(claude, old);
  checkTree(codex, pin);
  assert.deepEqual(readLock(), original);
  ok(run(managed, 'update', '--version', 'v0.1.0-beta.1'));
  checkTree(claude, pin);
  ok(run(managed, 'update', '--version', 'prior'));
  checkPins(old);
  checkTree(claude, old);
  checkTree(codex, pin);
  assert.deepEqual(readLock(), original);
  ok(run(managed, 'uninstall'));
  fixture(codex, '6667ba9');
});

test('unsafe links, conflicting sources and executable-mode changes do not authorize replacement', () => {
  const outside = path.join(tmp, 'outside');
  fs.mkdirSync(outside);
  fs.renameSync(alias(claude), path.join(tmp, 'alias'));
  fs.symlinkSync(outside, alias(claude), 'junction');
  writeLock({ version: 3, skills: { [codex]: { source: 'another/project' } } });
  ok(run(clone, 'install'));
  checkTree(claude, 'f36c3db');
  checkTree(codex, '6667ba9');
  points(alias(claude), outside);
  fs.unlinkSync(alias(claude));
  fs.renameSync(path.join(tmp, 'alias'), alias(claude));
  fs.unlinkSync(lock);
  fs.symlinkSync(outside, lock, 'junction');
  ok(run(clone, 'install'));
  points(lock, outside);
  checkTree(claude, 'f36c3db');
  fs.unlinkSync(lock);
  fs.symlinkSync(outside, path.join(globalDir(codex), 'nested'), 'junction');
  if (!windows) fs.chmodSync(relay(claude), 0o755);
  ok(run(clone, 'install'));
  checkTree(codex, '6667ba9', {}, ['nested']);
  points(path.join(globalDir(codex), 'nested'), outside);
  if (!windows) {
    checkTree(claude, 'f36c3db', { 'scripts/relay.mjs': 0o755 });
    fs.chmodSync(relay(claude), 0o644);
  }
  fs.unlinkSync(path.join(globalDir(codex), 'nested'));
  ok(run(clone, 'uninstall'));
});

test('changed alias and changed lock each prevent restore until the original post-image returns', () => {
  writeLock(original);
  ok(run(clone, 'install'));
  const post = readLock();
  const edited = structuredClone(post);
  edited.skills[codex].custom = 'personal';
  writeLock(edited);
  fs.renameSync(alias(claude), path.join(tmp, 'alias'));
  assert.match(ok(run(clone, 'install')), /target or alias changed/);
  assert.doesNotMatch(ok(run(clone, 'install')), /target or alias changed|folder or lock drift/);
  const kept = ok(run(clone, 'uninstall'));
  for (const name of [claude, codex]) assert.ok(kept.includes(path.join(recovery, `${name}.json`)), kept);
  assert.doesNotMatch(ok(run(clone, 'install')), /target or alias changed|folder or lock drift/);
  checkTree(claude, pin);
  checkTree(codex, pin);
  assert.deepEqual(readLock(), edited);
  fs.renameSync(path.join(tmp, 'alias'), alias(claude));
  writeLock(post);
  ok(run(clone, 'install'));
  ok(run(clone, 'uninstall'));
  checkTree(claude, 'f36c3db');
  checkTree(codex, '6667ba9');
  assert.deepEqual(readLock(), original);
});

test('absent and unsupported locks stay unmanaged; later local edits survive reinstall and removal', () => {
  fs.unlinkSync(lock);
  ok(run(clone, 'install'));
  checkTree(claude, pin);
  assert.ok(!exists(lock));
  ok(run(clone, 'uninstall'));
  checkTree(claude, 'f36c3db');
  writeLock({ version: 2, custom: true });
  ok(run(clone, 'install'));
  checkTree(claude, pin);
  fs.appendFileSync(relay(claude), 'personal');
  ok(run(clone, 'install'));
  ok(run(clone, 'uninstall'));
  assert.match(read(relay(claude)), /personal$/);
  assert.deepEqual(readLock(), { version: 2, custom: true });
  checkTree(codex, '6667ba9');
});

test('extra and modified files, independent newer and ambiguous snapshots are preserved', () => {
  const extra = path.join(globalDir(codex), 'personal');
  fs.writeFileSync(extra, 'mine');
  ok(run(clone, 'install'));
  assert.equal(read(extra), 'mine');
  checkTree(codex, '6667ba9', {}, ['personal']);
  fs.unlinkSync(extra);
  fs.appendFileSync(relay(codex), 'modified');
  ok(run(clone, 'install'));
  assert.match(read(relay(codex)), /modified$/);
  // Independent descendants in the real clone without changing its checkout.
  const commit = (tree) => git(delegates, 'commit-tree', tree, '-p', pin, '-m', 'later');
  const ref = 'refs/heads/fixture';
  const ambiguous = commit(git(delegates, 'rev-parse', '6667ba9^{tree}'));
  git(delegates, 'update-ref', ref, ambiguous);
  fixture(codex, '6667ba9');
  assert.match(ok(run(clone, 'install')), /ambiguous/);
  checkTree(codex, '6667ba9');
  const later = path.join(tmp, 'later');
  git(delegates, 'worktree', 'add', '-q', '--detach', later, pin);
  const file = `skills/${codex}/SKILL.md`;
  fs.appendFileSync(path.join(later, file), 'newer');
  git(later, 'commit', '-qm', 'newer', '--', file);
  const newer = git(later, 'rev-parse', 'HEAD');
  git(delegates, 'update-ref', ref, newer);
  fixture(codex, newer);
  assert.match(ok(run(clone, 'install')), /newer or divergent/);
  checkTree(codex, newer);
  ok(run(clone, 'uninstall'));
  checkTree(codex, newer);
  ok(run(managed, 'install', '--version', 'v0.1.0-beta.1'));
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
  assert.match(ok(run(clone, 'status')), /12 ok, 0 broken/);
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
