#!/usr/bin/env node
// Installer for Agentic Dev Factory: links the skills into Claude Code and Codex.
// Used by all three install methods. No dependencies. Run with --help.
//
// It creates symlinks and records them in ~/.agentic-dev-factory/install.json.
// Verified older delegate snapshots have separate reversible records.
// Future CLIs must keep the next line: departing installers use it at handover.
// adf:delegate-reconciliation-v1

import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual as same } from 'node:util';

const REPO = process.env.ADF_REPO_URL || 'https://github.com/AhmedAbdelfattah0/agentic-dev-factory.git';
const VENDOR = [
  { name: 'delegate-skills', url: 'https://github.com/amElnagdy/delegate-skills', commit: 'b61f641b8a84a8be7659de9818cabefbb0e2eefb' },
  { name: 'security-audit-skill', url: 'https://github.com/cloudflare/security-audit-skill', commit: 'b76cf16b6b6b9d386f37ca15dbc8b4d292c9a7f6' },
  { name: 'review-skills', url: 'https://github.com/amElnagdy/review-skills', commit: '092f8a83cbb781bc35dc43e26fe69841d529b8c5' },
  { name: 'guard-skills', url: 'https://github.com/amElnagdy/guard-skills', commit: '95a54f2e366aafa0c2fd5fb7ee7e9c18e6779bee' },
  { name: 'design-hillclimb', url: 'https://github.com/amElnagdy/design-hillclimb', commit: 'b339976333ea47fb85fc8483bb823443a765912c' },
];
// Marker inside a dependency clone this installer made.
const OWNED = 'agentic-dev-factory';
const AGENT_DIRS = { claude: '.claude/skills', codex: '.agents/skills' };
const HELP = `Usage: agentic-dev-factory <command> [options]

  install     link the skills (safe to run again)
  update      move to the newest release and relink
  list        show the skills and where they are installed
  status      show version, source, links, dependencies and updates
  check       print one line if a newer release exists (checked once a day)
  uninstall   remove installer links; final removal restores unchanged delegates

  --agent claude|codex|both   which agent to install for or remove (default: both)
  --version <tag>             install or return to a release (managed installs)
  --home <dir>                use another home directory (for testing the installer)

For rollback use the installed managed CLI (update --version <tag>). It restores
the recorded snapshot for that release, or the original before a legacy release.
Checking out an old clone or running an old npx package restores nothing.
Avoid concurrent skills updates: checks around rename are not a shared lock.
For manual recovery, save current edits first. In ~/.factory/reconcile/<name>.json
use the first before.files (path, mode, optional base64 bytes) to rebuild the
original folder, then restore only its before.entry in the skills lock if present.
For an interrupted swap, check the reported -old directory and pending backup.`;

class Fail extends Error {}
const die = (message) => { throw new Fail(message); };

const git = (dir, ...args) =>
  execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const gitOk = (dir, ...args) => spawnSync('git', ['-C', dir, ...args], { stdio: 'ignore' }).status === 0;
const lstat = (p) => { try { return fs.lstatSync(p); } catch { return null; } };
const WINDOWS = process.platform === 'win32';
// Windows links to folders are junctions, which need no special rights. Their
// stored target can carry a trailing separator, so it is normalised.
// Only absolute targets are normalised: we never make relative links, so one is never ours.
const normalised = (target) => (path.isAbsolute(target) ? path.resolve(target) : target);
const linkTarget = (p) => (lstat(p)?.isSymbolicLink() ? (WINDOWS ? normalised(fs.readlinkSync(p)) : fs.readlinkSync(p)) : null);
// Windows and macOS ignore case by default: only the native call returns the case on disk.
const ANY_CASE = WINDOWS || process.platform === 'darwin';
const real = (p) => (ANY_CASE ? fs.realpathSync.native(p) : fs.realpathSync(p));
const canonical = (p) => (ANY_CASE && fs.existsSync(p) ? fs.realpathSync.native(p) : p);
// unlink removes a link only, never what it points to.
const removeLink = (p) => { if (lstat(p)?.isSymbolicLink()) fs.unlinkSync(p); };
const onPath = (name) => (process.env.PATH ?? '').split(path.delimiter).some((dir) =>
  dir && (WINDOWS ? ['.exe', '.cmd', '.bat'] : ['']).some((ext) => fs.existsSync(path.join(dir, name + ext))));

function parse(argv) {
  const opts = { command: null, agent: null, version: null, home: os.homedir() };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const value = () => argv[++i] ?? die(`${a} needs a value`);
    if (a === '--agent') opts.agent = value();
    else if (a === '--version') opts.version = value();
    else if (a === '--home') opts.home = path.resolve(value());
    else if (a === '-h' || a === '--help') opts.command = 'help';
    else if (!a.startsWith('-') && !opts.command) opts.command = a;
    else die(`unknown option: ${a}`);
  }
  if (opts.agent && !['claude', 'codex', 'both'].includes(opts.agent)) die('--agent must be claude, codex or both');
  if (opts.version && opts.version.startsWith('-')) die('--version needs a tag name');
  return opts;
}

function context(opts) {
  opts.home = canonical(opts.home);
  const location = path.join(opts.home, '.agentic-dev-factory');
  const base = fs.existsSync(location) ? real(location) : location;
  const ctx = {
    ...opts,
    base,
    managedDir: path.join(base, 'app'),
    manifestFile: path.join(base, 'install.json'),
    vendorDir: path.join(opts.home, '.factory', 'vendor'),
    self: real(path.join(path.dirname(fileURLToPath(import.meta.url)), '..')),
  };
  if (['install', 'update', 'uninstall'].includes(opts.command)) reserveHome(ctx);
  ctx.manifest = null;
  if (linkTarget(ctx.manifestFile) !== null && !fs.existsSync(ctx.manifestFile)) die(`${ctx.manifestFile} is a broken link; move it aside and run again`);
  if (fs.existsSync(ctx.manifestFile)) {
    try { ctx.manifest = JSON.parse(fs.readFileSync(ctx.manifestFile, 'utf8')); }
    catch { die(`${ctx.manifestFile} is not readable JSON; move it aside and run install again`); }
    // Links recorded under another spelling of the home folder are still found.
    ctx.manifest.links = Object.fromEntries(Object.entries(ctx.manifest.links ?? {}).map(([p, target]) => {
      const home = path.resolve(p, '..', '..', '..');
      return [path.join(canonical(home), path.relative(home, p)), target];
    }));
  }
  return ctx;
}

const isManaged = (ctx, dir) => lstat(ctx.managedDir) !== null && linkTarget(ctx.managedDir) === null && real(ctx.managedDir) === canonical(dir);

// ---- versions ---------------------------------------------------------------

// Release tags look like v1.2.3 or v1.2.3-beta.4. A stable release wins over any prerelease.
function compareTags(a, b) {
  const split = (t) => { const [core, pre] = t.slice(1).split(/-(.*)/s); return { n: core.split('.').map(Number), pre }; };
  const x = split(a), y = split(b);
  for (let i = 0; i < 3; i++) if (x.n[i] !== y.n[i]) return x.n[i] - y.n[i];
  if (x.pre === y.pre) return 0;
  if (!x.pre) return 1;
  if (!y.pre) return -1;
  return x.pre.localeCompare(y.pre, 'en', { numeric: true });
}
function latestTag(tags) {
  const releases = tags.filter((t) => /^v\d+\.\d+\.\d+(-[0-9A-Za-z.]+)?$/.test(t)).sort(compareTags);
  const stable = releases.filter((t) => !t.includes('-'));
  return (stable.length ? stable : releases).at(-1) ?? null;
}
const describe = (dir) => {
  try { return git(dir, 'describe', '--tags', '--always', '--dirty'); } catch { return 'unknown'; }
};

function remoteTags(dir) {
  const out = execFileSync('git', ['ls-remote', '--tags', git(dir, 'remote', 'get-url', 'origin')],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 8000 });
  const commits = new Map();
  for (const line of out.split('\n').filter(Boolean)) {
    const [sha, ref] = line.split('\t');
    const tag = ref.replace('refs/tags/', '').replace('^{}', '');
    if (ref.endsWith('^{}') || !commits.has(tag)) commits.set(tag, sha);
  }
  return commits;
}

// The newest release on the remote, if the checkout does not already contain it.
function newerRelease(dir) {
  const commits = remoteTags(dir);
  const tag = latestTag([...commits.keys()]);
  if (!tag || gitOk(dir, 'merge-base', '--is-ancestor', commits.get(tag), 'HEAD')) return null;
  return tag;
}

// ---- the managed checkout ---------------------------------------------------

function ensureManagedClone(ctx) {
  if (linkTarget(ctx.managedDir) !== null) die(`${ctx.managedDir} is a link to another folder, not a clone this installer made; nothing changed`);
  const metadata = lstat(path.join(ctx.managedDir, '.git'));
  if (metadata) {
    if (process.env.ADF_BOOTSTRAP === '1') {
      if (!metadata.isDirectory()) die(`${ctx.managedDir} exists and is not a git clone; nothing changed`);
      if (git(ctx.managedDir, 'remote', 'get-url', 'origin') !== REPO) die(`${ctx.managedDir} is a clone of another repository; nothing changed`);
    }
    return;
  }
  if (lstat(ctx.managedDir)) die(`${ctx.managedDir} exists and is not a git clone; nothing changed`);
  fs.mkdirSync(ctx.base, { recursive: true });
  console.log(`cloning ${REPO} into ${ctx.managedDir}`);
  execFileSync('git', ['clone', '--quiet', REPO, ctx.managedDir], { stdio: 'inherit' });
}

// Returns the commit it came from, so a failed install can put it back.
function moveManaged(ctx, wanted) {
  const dir = ctx.managedDir;
  if (git(dir, 'status', '--porcelain')) die(`${dir} has local changes; commit or remove them, then run again. Nothing changed`);
  const previous = git(dir, 'rev-parse', 'HEAD');
  git(dir, 'fetch', '--quiet', '--tags', '--prune', 'origin');
  const newest = wanted ? null : latestTag([...remoteTags(dir).keys()]);
  const names = wanted ? [`refs/tags/${wanted}`, `refs/remotes/origin/${wanted}`] : [newest ? `refs/tags/${newest}` : 'refs/remotes/origin/main'];
  if (wanted && /^[0-9a-f]{7,40}$/.test(wanted)) names.push(wanted);
  const ref = names.find((n) => gitOk(dir, 'rev-parse', '--verify', '--quiet', `${n}^{commit}`)) ?? die(`no such version: ${wanted ?? newest}`);
  // Without --version, never go back: the checkout may already contain the newest release.
  if (!wanted && ctx.manifest && isManaged(ctx, ctx.manifest.source)) {
    const current = latestTag(git(dir, 'tag', '--points-at', 'HEAD').split('\n'));
    if (gitOk(dir, 'merge-base', '--is-ancestor', ref, 'HEAD') || (current && newest && compareTags(current, newest) >= 0)) return previous;
  }
  if (!gitOk(dir, 'cat-file', '-e', `${ref}:scripts/cli.mjs`)) die(`${wanted ?? ref} is older than this installer; nothing changed`);
  git(dir, 'checkout', '--quiet', '--detach', '--no-overwrite-ignore', ref);
  return previous;
}

// Run the installer that belongs to the checked-out version, so its skill list and pins apply.
async function handOver(ctx, source, args, restore) {
  const script = path.join(source, 'scripts', 'cli.mjs');
  const undo = [];
  let status;
  try {
    // The old child only knows about links. Undo our transitions before it runs.
    if (restore && !/^\/\/ adf:delegate-reconciliation-v1$/m.test(fs.readFileSync(script, 'utf8'))) {
      const transition = reconcileDelegates(ctx, undo, true);
      if (transition) {
        if (ctx.manifest) writeManifest(ctx, { ...ctx.manifest, reconciliation: transition.id });
        undo.length = 0;
        for (const plan of transition.plans) fs.unlinkSync(plan.pending);
      }
    }
    // Gate even legacy code on publication of its PID. If the parent dies
    // before sending, IPC closes without importing the installer.
    const gate = `process.exitCode = 1; process.once('message', () => {
      process.exitCode = 0;
      if (process.connected) process.disconnect();
      import(require('node:url').pathToFileURL(process.argv[1]).href);
    })`;
    const child = spawn(process.execPath, ['-e', gate, script, ...args, '--home', ctx.home], {
      stdio: ['inherit', 'inherit', 'inherit', 'ipc'], env: { ...process.env, ADF_HANDED_OVER: '1' },
    });
    ctx.child = child;
    // Disconnecting the unopened gate can suppress 'close'. Track the process
    // itself; a failed spawn has no process and emits only 'error'.
    const exited = new Promise(resolve => {
      child.once('exit', resolve);
      child.on('error', e => {
        console.error(e.message);
        if (!child.pid) resolve(1);
      });
    });
    try {
      if (child.pid) {
        ctx.addWriter?.(child.pid);
        child.send('start');
      }
    } catch (e) {
      if (child.connected) child.disconnect();
      throw e;
    } finally {
      status = await exited;
      ctx.child = null;
    }
  } finally {
    if (status !== 0 && restore) {
      unwind(undo);
      restore();
      console.error(`agentic-dev-factory: restored ${describe(source)}`);
    }
  }
  process.exit(status ?? 1);
}

// ---- dependencies -----------------------------------------------------------

// Every change it makes is added to `undo`.
function ensureVendor(ctx, undo) {
  const missing = [], move = [];
  for (const v of VENDOR) {
    const dir = path.join(ctx.vendorDir, v.name);
    if (!lstat(dir)) { missing.push(v); continue; }
    if (!lstat(path.join(dir, '.git'))) die(`${dir} exists and is not a git clone; nothing changed`);
    if (git(dir, 'rev-parse', 'HEAD') === v.commit) {
      if (git(dir, 'status', '--porcelain')) die(`${dir} has local changes; nothing changed`);
      continue;
    }
    const origin = git(dir, 'remote', 'get-url', 'origin').replace(/\.git$/, '');
    if (!fs.existsSync(path.join(dir, '.git', OWNED)) || origin !== v.url || git(dir, 'status', '--porcelain')) {
      die(`${dir} is not at the pinned commit, and it has changes or was not cloned by this installer; move it aside and run again`);
    }
    move.push(v);
  }
  if (missing.length) {
    fs.mkdirSync(ctx.vendorDir, { recursive: true });
    const tmp = fs.mkdtempSync(path.join(ctx.vendorDir, '.clone-'));
    try {
      for (const v of missing) {
        const to = path.join(tmp, v.name);
        execFileSync('git', ['clone', '--quiet', v.url, to], { stdio: 'inherit' });
        git(to, 'checkout', '--quiet', '--detach', v.commit);
        fs.writeFileSync(path.join(to, '.git', OWNED), '');
      }
      for (const v of missing) {
        const dir = path.join(ctx.vendorDir, v.name);
        fs.renameSync(path.join(tmp, v.name), dir);
        undo.push(() => fs.rmSync(dir, { recursive: true, force: true }));
        console.log(`fetched ${v.name} at ${v.commit.slice(0, 7)}`);
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }
  for (const v of move) {
    const dir = path.join(ctx.vendorDir, v.name);
    const previous = git(dir, 'rev-parse', 'HEAD');
    git(dir, 'fetch', '--quiet', 'origin');
    git(dir, 'checkout', '--quiet', '--detach', '--no-overwrite-ignore', v.commit);
    undo.push(() => git(dir, 'checkout', '--quiet', '--detach', '--no-overwrite-ignore', previous));
    console.log(`moved ${v.name} to ${v.commit.slice(0, 7)}`);
  }
}

// ---- global delegates -------------------------------------------------------

const delegate = VENDOR.find((v) => v.name === 'delegate-skills');
const pin = delegate.commit;
const roots = ['.agents', '.claude', '.codex'];

function unwind(undo) {
  for (const step of undo.reverse()) {
    try { step(); } catch (e) { console.error(`agentic-dev-factory: could not undo a step: ${e.message}`); }
  }
}

function stat(p) {
  try { return fs.lstatSync(p); } catch (e) { if (e.code !== 'ENOENT') throw e; }
}

function safeDir(p) {
  const s = stat(p);
  if (s && !s.isDirectory()) die(`unsafe link or non-directory: ${p}`);
  return s;
}

// Never use a resolved link as the destination. Only accept direct aliases to
// one real, same-name directory, through real host directories.
function layout(home, name) {
  const aliases = [];
  let target;
  for (const root of roots) {
    const host = path.join(home, root);
    if (!safeDir(host) || !safeDir(path.join(host, 'skills'))) continue;
    const p = path.join(host, 'skills', name);
    const s = stat(p);
    if (!s) continue;
    if (s.isSymbolicLink()) aliases.push([p, fs.readlinkSync(p)]);
    else if (!s.isDirectory() || target) die('ambiguous or unsafe delegate directories');
    else target = { dir: p, aliases };
  }
  for (const [p, link] of aliases) {
    if (!target || ![target.dir, path.relative(path.dirname(p), target.dir)].includes(normalised(link)) || real(p) !== real(target.dir)) {
      die(`unsafe alias: ${p}`);
    }
  }
  return target;
}

// Include empty directories, permissions and raw bytes in both images. A link
// or special file anywhere in the tree disqualifies the whole snapshot.
function snapshot(dir, prefix = '') {
  return fs.readdirSync(dir).sort().flatMap((name) => {
    const p = path.join(dir, name), file = prefix + name;
    const s = fs.lstatSync(p), mode = s.mode & 0o7777;
    if (s.isDirectory()) return [[file, mode], ...snapshot(p, `${file}/`)];
    if (!s.isFile()) die(`unsafe link or special file: ${file}`);
    return [[file, mode, fs.readFileSync(p, 'base64')]];
  });
}

function object(repo, args) {
  return execFileSync('git', ['--no-replace-objects', '-C', repo, ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
}

function inventory(repo, files) {
  if (git(repo, 'rev-parse', '--show-object-format') !== 'sha1') die('unsupported git object format');
  return new Map(files.map(([file, mode, bytes]) => {
    if (bytes === undefined) return [file, '040000'];
    const blob = Buffer.from(bytes, 'base64');
    const id = createHash('sha1').update(`blob ${blob.length}\0`).update(blob).digest('hex');
    return [file, `${!WINDOWS && (mode & 0o100) ? '100755' : '100644'} ${id}`];
  }));
}

function tree(repo, id) {
  const entries = object(repo, ['ls-tree', '-rtz', id]).toString().split('\0').filter(Boolean);
  return new Map(entries.map((line) => {
    const [meta, file] = line.split('\t');
    const [mode, type, hash] = meta.split(' ');
    return [file, type === 'tree' ? mode : `${mode} ${hash}`];
  }));
}

// Repeated identical trees inside the ancestry are one snapshot, not evidence
// of an install date. A witness outside the ancestry makes it unsafe to move.
function skillTrees(repo, skill, ...refs) {
  const commits = git(repo, '--no-replace-objects', 'rev-list', ...refs).split('\n').filter(Boolean);
  // Bound argv for Windows. --revs-only stops at the first missing path;
  // resume after that commit. No child waits for EOF on a Node 18 pipe.
  const trees = new Set();
  for (let i = 0; i < commits.length;) {
    const batch = commits.slice(i, i + 128);
    const ids = git(repo, '--no-replace-objects', 'rev-parse', '--revs-only', ...batch.map(c => `${c}:${skill}`)).split('\n').filter(Boolean);
    for (const id of ids) trees.add(id);
    i += ids.length;
    if (ids.length < batch.length) i++;
  }
  return { trees, commits };
}

function identify(repo, name, files, entry, pinned, refresh) {
  const skill = `skills/${name}`;
  const current = inventory(repo, files);
  const replacement = tree(repo, pinned);
  if (same(current, replacement)) return null;
  if (git(repo, 'rev-parse', '--is-shallow-repository') !== 'false') die('missing history (shallow clone)');
  const { trees, commits } = skillTrees(repo, skill, pin);
  const matches = id => same(current, tree(repo, id));
  const match = [...trees].find(matches);
  if (match) refresh(repo);
  const { trees: other } = skillTrees(repo, skill, '--all', '--not', pin);
  if (!match) {
    if ([...other].some(matches)) die('newer or divergent snapshot');
    die('unknown or mixed snapshot (modified, missing or extra files)');
  }
  if (other.has(match)) die('ambiguous snapshot history');
  if (entry) {
    const expected = { source: 'amElnagdy/delegate-skills', sourceType: 'github', skillPath: `${skill}/SKILL.md` };
    if (Object.entries(expected).some(([k, v]) => k in entry && entry[k] !== v) ||
        ('sourceUrl' in entry && ![delegate.url, `${delegate.url}.git`].includes(entry.sourceUrl))) die('conflicting lock source');
    if ('commit' in entry && !commits.includes(entry.commit)) die('newer or unknown lock commit');
    if ('skillFolderHash' in entry && !trees.has(entry.skillFolderHash)) {
      die('newer or unknown lock tree');
    }
  }
  return { pinned, replacement, from: match };
}

function materialize(dir, files) {
  for (const [file, mode, bytes] of files) {
    if (file.split('/').some((s) => !s || s === '.' || s === '..' || /[\\:]/.test(s))) die('unsafe snapshot path');
    const p = path.join(dir, file);
    if (bytes === undefined) fs.mkdirSync(p);
    else fs.writeFileSync(p, Buffer.from(bytes, 'base64'), { flag: 'wx' });
  }
  // A read-only directory must stay writable until its children exist.
  if (!WINDOWS) {
    for (const [file, mode] of [...files].reverse()) fs.chmodSync(path.join(dir, file), mode);
  }
}

function compatible(ctx, repo, name, replacement, stage) {
  const files = [...replacement].map(([file, spec]) => {
    const [mode, hash] = spec.split(' ');
    if (mode === '040000') return [file, 0o755];
    if (!['100644', '100755'].includes(mode)) die('unsafe pinned tree');
    return [file, parseInt(mode, 8) & 0o777, object(repo, ['cat-file', 'blob', hash]).toString('base64')];
  });
  materialize(stage, files);
  const help = execFileSync(process.execPath, ['scripts/relay.mjs', '--help'], {
    cwd: stage, encoding: 'utf8', env: { ...process.env, HOME: ctx.home, USERPROFILE: ctx.home },
  });
  const flags = ['--brief', '--cd', '--read-only', '--effort', '--session'];
  if (name === 'codex-delegate') flags.push('--network-access');
  for (const flag of flags) if (!new RegExp(`^\\s*${flag}\\s`, 'm').test(help)) die(`replacement lacks ${flag}`);
}

function readRecord(file) {
  const s = stat(file);
  if (!s) return null;
  if (!s.isFile()) die(`unsafe link or non-file: ${file}`);
  const fd = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0));
  try {
    const opened = fs.fstatSync(fd);
    if (opened.dev !== s.dev || opened.ino !== s.ino) die(`conflict opening ${file}`);
    return { raw: fs.readFileSync(fd), mode: s.mode & 0o7777, ino: s.ino, mtime: s.mtimeMs };
  } finally { fs.closeSync(fd); }
}

function replaceRecord(file, before, raw, publication) {
  safeDir(path.dirname(file));
  const tmp = `${file}.${process.pid}`;
  let fd, watch, after, published = false;
  if (raw !== null) fs.writeFileSync(tmp, raw, { flag: 'wx', mode: 0o600 });
  try {
    if (!WINDOWS && before && raw !== null) fs.chmodSync(tmp, before.mode);
    after = raw === null ? null : readRecord(tmp);
    // Observe writes to the displaced inode. Windows cannot replace an open
    // destination, so retain the inode by name there, not by an open handle.
    if (publication && WINDOWS) {
      const link = `${file}.watch-${randomUUID()}`;
      if (!same(readRecord(file), before)) die(`conflict: ${file} changed before observation`);
      fs.linkSync(file, link);
      watch = { link, identity: fs.lstatSync(link) };
      if (!same(readRecord(link), before)) die(`conflict: ${file} changed before replacement`);
    } else if (publication) {
      fd = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0));
    }
    safeDir(path.dirname(file));
    if (!same(readRecord(file), before)) die(`conflict: ${file} changed; not overwriting`);
    // Once rename starts, a thrown error need not prove the old path survived.
    if (publication) publication.state = 'uncertain';
    if (raw === null) fs.unlinkSync(file);
    else fs.renameSync(tmp, file);
    published = true;
    if (publication) publication.state = 'published';
    safeDir(path.dirname(file));
    if (!same(readRecord(file), after)) die(`conflict after replacing ${file}`);
    if (publication) {
      const retained = watch && readRecord(watch.link);
      if (watch && retained?.ino !== before.ino) die(`conflict: displaced ${file} unavailable`);
      const displaced = watch ? retained.raw : fs.readFileSync(fd);
      if (!displaced.equals(before.raw)) {
        publication.state = 'uncertain';
        replaceRecord(file, after, displaced);
        publication.state = 'refused';
        die(`conflict: restored concurrent edit to ${file}`);
      }
    }
    return after;
  } catch (error) {
    if (!published && publication?.state === 'uncertain') {
      // A failed rename is a refusal only when both original inodes and
      // contents survived. Otherwise retain the evidence and the first error.
      try {
        safeDir(path.dirname(file));
        if (same(readRecord(tmp), after) && same(readRecord(file), before)) publication.state = 'refused';
      } catch { /* inconclusive */ }
    }
    throw error;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
    if (watch) {
      const current = stat(watch.link);
      if (current?.dev === watch.identity.dev && current.ino === watch.identity.ino) fs.unlinkSync(watch.link);
    }
    if (!published && raw !== null && publication?.state !== 'uncertain' && stat(tmp)) fs.unlinkSync(tmp);
  }
}

const lockText = data => `${JSON.stringify(data, null, 2)}\n`;

function readLock(file) {
  safeDir(path.dirname(file));
  const before = readRecord(file);
  let data;
  try { data = JSON.parse(before?.raw ?? 'null'); } catch { /* unsupported */ }
  const skills = data?.version === 3 && data.skills && typeof data.skills === 'object' && !Array.isArray(data.skills) ? data.skills : null;
  return { before, data, skills, writable: !!skills && Buffer.from(lockText(data)).equals(before.raw) };
}

function planDelegate(ctx, name, lock, record, prepare, restore, refresh) {
  const saved = readRecord(record);
  if (!saved && restore) return;
  const history = saved ? JSON.parse(saved.raw) : [];
  const previous = history.at(-1);
  const orphan = reason => {
    if (previous.reported && !restore) return;
    if (!previous.reported) {
      previous.reported = true;
      replaceRecord(record, saved, JSON.stringify(history));
    }
    die(`${reason}; compare with backup and restore the recorded layout or edits by hand: ${record}`);
  };
  let target;
  try { target = layout(ctx.home, name); } catch (e) {
    if (previous) return orphan(e.message);
    throw e;
  }
  if (!target && !previous) return;
  if (previous) {
    const { dir, aliases } = previous.target;
    // Earlier v1 records included inode numbers. Only the layout persists.
    if (!same({ dir, aliases: aliases.map(([p, link]) => [p, link]) }, target)) {
      return orphan('target or alias changed');
    }
  }
  const repo = path.join(ctx.vendorDir, delegate.name);
  // A folder already at the old pin needed no transition of its own. In that
  // case the next transition's verified pre-image identifies the rollback.
  const wantedTree = restore ? null : git(repo, '--no-replace-objects', 'rev-parse', `${pin}:skills/${name}`);
  const index = restore ? 0 : history.findIndex((step) => step.from === wantedTree);
  let before, after, report, stage;
  const restoring = index >= 0;
  if (restoring) {
    before = previous.after;
    after = history[index].before;
    history.splice(index);
    stage = prepare();
    materialize(stage, after.files);
    report = index ? 'restored previous snapshot' : 'restored original snapshot';
  } else {
    const entry = lock.skills?.[name] ?? null;
    if (entry !== null && (typeof entry !== 'object' || Array.isArray(entry))) die('unsupported lock record');
    before = { files: snapshot(target.dir), entry };
    if (previous && !same(previous.after, before)) return orphan('folder or lock drift');
    const match = identify(repo, name, before.files, entry, wantedTree, refresh);
    if (!match) return;
    stage = prepare();
    compatible(ctx, repo, name, match.replacement, stage);
    const updated = lock.writable && entry && { ...entry, skillFolderHash: match.pinned, updatedAt: new Date().toISOString() };
    if (updated && 'commit' in updated) updated.commit = pin;
    after = { files: snapshot(stage), entry: updated || entry };
    history.push({ target, pin, from: match.from, before, after });
    report = `reconciled ${match.from.slice(0, 7)} -> ${pin.slice(0, 7)}${updated ? '' : ' (unmanaged lock)'}`;
  }
  return { name, record, saved, next: history.length ? JSON.stringify(history) : null, target, stage, before, after, report, restoring };
}

const top = files => files.map(([p]) => p).filter(p => !p.includes('/'));
const subset = (files, names) => files.filter(([p]) => names.includes(p.split('/')[0]));

// Inode identity is a short-lived guard only, never a restore requirement.
function bindFolder(ctx, { name, target, stage }) {
  if (!same(layout(ctx.home, name), target)) die(`${name} layout changed`);
  const root = safeDir(target.dir);
  return () => {
    for (const dir of [path.join(ctx.home, '.factory'), path.dirname(path.dirname(stage)), path.dirname(stage), stage, `${stage}-old`]) {
      if (!safeDir(dir)) die(`missing ${dir}`);
    }
    const current = safeDir(target.dir);
    if (!same(layout(ctx.home, name), target) || !current || current.dev !== root?.dev || current.ino !== root?.ino) die(`${name} layout changed`);
  };
}

function moveItems(check, src, dest, names) {
  for (const item of names) {
    check();
    if (!item || /[\\/:]/.test(item) || item === '.' || item === '..') die('unsafe snapshot path');
    const from = path.join(src, item), to = path.join(dest, item);
    if (stat(to)) die(`conflict: ${to}`);
    const s = fs.lstatSync(from);
    if (WINDOWS || !s.isDirectory() || (s.mode & 0o200)) {
      fs.renameSync(from, to);
      continue;
    }
    // Moving a directory between parents can require write access to '..'.
    // Restore through the same descriptor whether the rename succeeds or not.
    const fd = fs.openSync(from, fs.constants.O_RDONLY | fs.constants.O_DIRECTORY | fs.constants.O_NOFOLLOW);
    try {
      fs.fchmodSync(fd, (s.mode & 0o7777) | 0o200);
      try { fs.renameSync(from, to); } finally { fs.fchmodSync(fd, s.mode & 0o7777); }
    } finally { fs.closeSync(fd); }
  }
}

class PublicationFailure extends Fail {}

// A new transaction (including uninstall/rollback) moves before -> after.
// Compensation and restart run the same operation in reverse, using the two
// halves of the journaled swap instead of materializing another snapshot.
function restoreDelegate(ctx, plan, file, undo, check) {
  const { name, target: { dir }, record, saved, next, stage, pending } = plan;
  const old = `${stage}-old`;
  const [from, to, source, dest] = undo ? [plan.before, plan.after, stage, old] : [plan.after, plan.before, old, stage];
  let started = false;
  try {
    check ??= bindFolder(ctx, plan);
    if (undo) fs.mkdirSync(old);
    check();
    const live = snapshot(dir), staged = snapshot(source), displaced = snapshot(dest);
    const moved = top(displaced);
    const outgoing = top(from.files).filter(p => !moved.includes(p));
    const incoming = top(staged);
    const remaining = top(to.files).filter(p => !incoming.includes(p));
    const complete = same(live, from.files), original = same(live, to.files);
    const partial = !undo && !complete && !original;
    const lock = readLock(file);
    const entry = lock.skills?.[name] ?? null;
    // A pending rename may not have published yet, or recovery may itself
    // have been interrupted after restoring the entry.
    const atTarget = same(entry, to.entry);
    const unpublished = !undo && plan.publishing === false;
    const mayBeRestored = !undo && (!plan.published || plan.reverting);
    const expected = (!unpublished && same(entry, from.entry)) || (mayBeRestored && atTarget);
    if (!expected || (!atTarget && !lock.writable)) die('folder or lock drift');

    // An interrupted directory rename can leave its temporary owner-write
    // bit set. Defer even that repair until all three inventories match.
    const repairs = [];
    const matches = (root, actual, expected) => {
      if (!WINDOWS && partial) {
        for (const [i, [item, mode, bytes]] of expected.entries()) {
          if (bytes !== undefined || item.includes('/') || (mode & 0o200)) continue;
          if (same(actual[i], [item, mode | 0o200])) {
            repairs.push([path.join(root, item), mode]);
            actual[i] = [item, mode];
          }
        }
      }
      return same(actual, expected);
    };
    // During evacuation an unrelated arriving file can stay in place. It
    // must never mask a changed or missing item in either recorded image.
    const extra = partial && !outgoing.length && incoming.length && !remaining.length;
    const visible = extra ? subset(live, top(to.files)) : live;
    if ((undo && !complete) || (outgoing.length && remaining.length) ||
        !matches(dest, displaced, subset(from.files, moved)) ||
        !matches(source, staged, subset(to.files, incoming)) ||
        !matches(dir, visible, outgoing.length ? subset(from.files, outgoing) : subset(to.files, remaining))) die('folder or lock drift');
    if (undo) {
      writePending(plan, null);
      started = true;
      undo.push(() => restoreDelegate(ctx, plan, file, null, check));
    }
    for (const [p, mode] of repairs) fs.chmodSync(p, mode);
    moveItems(check, dir, dest, outgoing);
    check();
    if ((!extra && fs.readdirSync(dir).length && !remaining.length) || !same(snapshot(dest), from.files)) die(`${name} changed during swap`);
    moveItems(check, source, dir, incoming);
    check();
    const restored = snapshot(dir);
    if (!same(extra ? subset(restored, top(to.files)) : restored, to.files) || !same(snapshot(dest), from.files) || fs.readdirSync(source).length) die(`${name} changed during publication`);

    const publication = { state: 'refused' };
    const phase = undo ? 'publishing' : 'reverting';
    const previous = plan[phase];
    let marker;
    try {
      plan[phase] = true;
      marker = writePending(plan, readRecord(pending));
      if (!atTarget) {
        lock.skills[name] = to.entry;
        replaceRecord(file, lock.before, lockText(lock.data), publication);
      } else if (!same(readRecord(file), lock.before)) die(`conflict: ${file} changed`);
    } catch (e) {
      // The full lock file is the commit point in either direction. Never
      // let outer compensation retry this step or consume its evidence.
      if (undo) undo.pop();
      let reason = `lock publication ${publication.state}: ${e.message}`;
      if (publication.state === 'refused') {
        try {
          check();
          if (!same(snapshot(dir), restored) || !same(snapshot(dest), from.files) || fs.readdirSync(source).length) die('folder changed');
          moveItems(check, dir, source, incoming);
          moveItems(check, dest, dir, outgoing);
          plan[phase] = previous;
          if (marker) writePending(plan, marker);
        } catch (reverse) { reason += `; could not finish reversal: ${reverse.message}`; }
      }
      throw new PublicationFailure(`${reason}; kept backup: ${pending}, ${old}, ${record}`);
    }
    if (undo) {
      plan.published = true;
      writePending(plan, readRecord(pending));
      replaceRecord(record, saved, next);
      console.log(`global ${name}: ${plan.report}`);
    } else {
      const current = readRecord(record);
      const text = current?.raw.toString() ?? null;
      if (text !== (saved?.raw.toString() ?? null)) {
        if (text !== next) die(`record conflict: ${record}`);
        replaceRecord(record, current, saved?.raw ?? null);
      }
      fs.unlinkSync(pending);
    }
    return true;
  } catch (e) {
    if (e instanceof PublicationFailure) throw e;
    if (!undo) die(`${e.message}; kept backup: ${pending}, ${old}, ${record}`);
    if (started || !plan.restoring) throw e;
    console.log(`left global ${name}: ${e.message}; kept backup: ${record}`);
    return false;
  }
}

function cleanWork(work) {
  try {
    if (!safeDir(path.dirname(path.dirname(work))) || !safeDir(path.dirname(work)) || !safeDir(work)) return;
    // The saved original may contain non-writable directories.
    const writable = dir => {
      fs.chmodSync(dir, 0o700);
      for (const item of fs.readdirSync(dir, { withFileTypes: true })) if (item.isDirectory()) writable(path.join(dir, item.name));
    };
    if (!WINDOWS) writable(work);
    fs.rmSync(work, { recursive: true, force: true });
    return true;
  } catch { console.error(`could not clean ${work}`); }
}

function writePending(plan, previous) {
  const saved = plan.saved && { raw: plan.saved.raw.toString() };
  return replaceRecord(plan.pending, previous, JSON.stringify({ ...plan, saved }));
}

function finishDelegates(transition) {
  for (const p of transition?.plans ?? []) {
    try { fs.unlinkSync(p.pending); }
    catch (e) { console.error(`could not remove ${p.pending}: ${e.message}`); }
  }
}

function publishLock(file, text) {
  const tmp = `${file}.tmp-${randomUUID()}`;
  const options = { flag: 'wx', mode: 0o600 };
  fs.writeFileSync(tmp, text, options);
  try { fs.linkSync(tmp, file); }
  catch (e) {
    if (!['EPERM', 'ENOTSUP', 'EOPNOTSUPP', 'ENOSYS', 'EXDEV'].includes(e.code)) throw e;
    fs.writeFileSync(file, text, options);
  } finally { fs.unlinkSync(tmp); }
}

function reserveHome(ctx) {
  const mutex = path.join(ctx.base, 'install.lock');
  const owner = { pid: process.pid, pids: [process.pid], host: os.hostname(), started: Date.now(), untrackedGitPossible: true };
  ctx.stages = [];
  process.once('exit', () => {
    for (const { pending, work } of ctx.stages) if (!lstat(pending)) cleanWork(work);
  });
  function occupied() {
    let holder;
    try { holder = JSON.parse(readRecord(mutex).raw); } catch { /* unreadable is still reserved */ }
    const listed = holder?.pids === undefined ? [holder?.pid] : holder.pids;
    const pids = Array.isArray(listed) && listed.every(pid => Number.isSafeInteger(pid) && pid > 0) ? listed : [];
    if (holder?.host === owner.host && process.env.ADF_HANDED_OVER === '1' && pids[1] === process.pid) return;
    const host = typeof holder?.host === 'string' && /^\S+$/.test(holder.host) ? holder.host : 'unknown';
    const started = Number.isSafeInteger(holder?.started) && holder.started >= 0 ? new Date(holder.started).toJSON() : null;
    die(`Factory lock: ${mutex} (host: ${host}, PIDs: ${pids.join(', ') || 'unknown'}, started: ${started ?? 'unknown'}). ` +
      `Factory cannot prove that no command (including Git it started) is still running. ` +
      `Wait for all Factory commands and their Git subprocesses to finish on every host sharing this home. ` +
      `If in doubt, restart all affected machines. If you cannot confirm all writers have stopped, leave the lock in place. ` +
      `Only after confirmation, delete ${mutex} and run again`);
  }
  if (stat(mutex)) return occupied();
  const created = fs.mkdirSync(ctx.base, { recursive: true });
  try { publishLock(mutex, JSON.stringify(owner)); }
  catch (e) { if (e.code === 'EEXIST') return occupied(); throw e; }
  let owned = readRecord(mutex);
  if (owned?.raw.toString() !== JSON.stringify(owner)) die(`lost ownership of ${mutex}`);
  ctx.addWriter = pid => {
    owner.pids.push(pid);
    owned = replaceRecord(mutex, owned, JSON.stringify(owner));
  };
  process.once('exit', function releaseHome() {
    if (ctx.child) return;
    try { if (same(readRecord(mutex), owned)) fs.unlinkSync(mutex); }
    catch (e) { console.error(`could not release ${mutex}: ${e.message}`); }
    if (created && ctx.command === 'uninstall') {
      try { fs.rmdirSync(ctx.base); } catch (e) {
        if (!['ENOTEMPTY', 'EEXIST', 'ENOENT'].includes(e.code)) console.error(e.message);
      }
    }
  });
}

const stageName = /^\.stage-[A-Za-z0-9]{6}$/;

function sweepStages(base) {
  const items = fs.readdirSync(base, { withFileTypes: true });
  const referenced = new Set();
  for (const item of items) {
    if (!item.name.endsWith('.pending.json')) continue;
    // If a marker cannot be understood, no stage is known to be orphaned.
    const { stage } = JSON.parse(readRecord(path.join(base, item.name)).raw);
    referenced.add(path.dirname(stage));
  }
  for (const item of items) {
    const work = path.join(base, item.name);
    if (item.isDirectory() && stageName.test(item.name) && !referenced.has(work) && cleanWork(work)) {
      console.log(`removed orphan staging directory: ${work}`);
    }
  }
}

function reconcileDelegates(ctx, undo, restore = false, removing = false) {
  const base = path.join(ctx.home, '.factory', 'reconcile');
  const file = path.join(ctx.home, '.agents', '.skill-lock.json');
  const names = ['claude-delegate', 'codex-delegate'];
  const present = name => roots.some(root => lstat(path.join(ctx.home, root, 'skills', name)));
  try {
    safeDir(path.dirname(base));
    if (!safeDir(base)) {
      if (restore || !names.some(present)) return;
      fs.mkdirSync(base, { mode: 0o700 });
    }
  } catch (e) {
    if (names.some(present) || !lstat(path.dirname(base))?.isSymbolicLink()) console.log(`left global delegates: ${e.message}`);
    return;
  }
  try { sweepStages(base); } catch (e) { console.log(`left staging directories: ${e.message}`); }
  const ready = [];
  for (const name of names) {
    const record = path.join(base, `${name}.json`), pending = path.join(base, `${name}.pending.json`);
    try {
      const marker = readRecord(pending);
      if (marker) {
        const plan = JSON.parse(marker.raw);
        const work = path.dirname(plan.stage);
        if (plan.name !== name || plan.record !== record || plan.pending !== pending || path.dirname(work) !== base ||
            !stageName.test(path.basename(work)) || plan.stage !== path.join(work, name)) die(`invalid marker: ${pending}`);
        const committed = plan.publishing && (plan.removing ? !ctx.manifest :
          plan.id === ctx.manifest?.reconciliation);
        if (committed) fs.unlinkSync(pending);
        else restoreDelegate(ctx, plan, file);
        cleanWork(work);
        console.log(`global ${name}: ${committed ? 'finished' : 'recovered'} interrupted transition`);
      }
      if (stat(record) || (!restore && present(name) && layout(ctx.home, name))) ready.push({ name, record, pending });
    } catch (e) {
      if (e instanceof PublicationFailure) throw e;
      console.log(`left global ${name}: ${e.message}`);
    }
  }
  if (removing && !ctx.manifest) {
    for (const { record } of ready) console.log(`kept backup: ${record}`);
    return;
  }
  if (!ready.length) return;
  let lock, fetched;
  try {
    if (!restore) { safeDir(ctx.vendorDir); safeDir(path.join(ctx.vendorDir, delegate.name)); }
    lock = readLock(file);
  } catch (e) {
    for (const { name, record } of ready) console.log(`left global ${name}: ${e.message}${restore ? `; kept backup: ${record}` : ''}`);
    return;
  }
  const refresh = repo => {
    fetched ??= spawnSync('git', ['-C', repo, 'fetch', '--quiet', 'origin', '+refs/heads/*:refs/remotes/origin/*'], {
      stdio: 'ignore', env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' },
    }).status === 0;
    if (!fetched) die('could not refresh delegate history; left unchanged');
  };
  const id = randomUUID();
  const plans = [];
  for (const { name, record, pending } of ready) {
    const prepare = () => {
      safeDir(base);
      const work = fs.mkdtempSync(path.join(base, '.stage-'));
      ctx.stages.push({ pending, work });
      const stage = path.join(work, name);
      fs.mkdirSync(stage);
      return stage;
    };
    let plan;
    try {
      plan = planDelegate(ctx, name, lock, record, prepare, restore, refresh);
    } catch (e) {
      const message = e.message.split('\n')[0];
      console.log(`left global ${name}: ${message}${restore && !message.includes(record) ? `; kept backup: ${record}` : ''}`);
    }
    if (!plan) continue;
    Object.assign(plan, { pending, id, removing, publishing: false });
    if (restoreDelegate(ctx, plan, file, undo)) plans.push(plan);
  }
  if (plans.length) return { id, plans };
}

// ---- links ------------------------------------------------------------------

function skillSources(ctx, source) {
  const dir = path.join(source, 'skills');
  const skills = fs.readdirSync(dir).filter((n) => n.startsWith('factory-')).sort()
    .map((name) => [name, path.join(dir, name)]);
  skills.push(['factory-security-audit', path.join(ctx.vendorDir, 'security-audit-skill', 'skills', 'security-audit')]);
  return skills;
}

const agentsOf = (agent) => (!agent || agent === 'both' ? Object.keys(AGENT_DIRS) : [agent]);

function writeManifest(ctx, manifest) {
  fs.mkdirSync(ctx.base, { recursive: true });
  const tmp = `${ctx.manifestFile}.${process.pid}`;
  fs.writeFileSync(tmp, `${JSON.stringify(manifest, null, 2)}\n`);
  fs.renameSync(tmp, ctx.manifestFile);
}

// Makes or replaces one link. On Linux and macOS a rename keeps the name present
// throughout; Windows has to remove the old link first and puts it back on failure.
function setLink(p, target) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const tmp = `${p}.new-${process.pid}`;
  fs.symlinkSync(target, tmp, WINDOWS ? 'junction' : null);
  const old = WINDOWS ? linkTarget(p) : null;
  try {
    if (old !== null) fs.unlinkSync(p);
    fs.renameSync(tmp, p);
  } catch (error) {
    try { removeLink(tmp); } catch { console.error(`agentic-dev-factory: remove ${tmp} by hand`); }
    if (old !== null && !lstat(p)) {
      // A failed restore is reported beside the error, never instead of it.
      try { fs.symlinkSync(old, p, 'junction'); }
      catch (e) { console.error(`agentic-dev-factory: could not restore ${p} -> ${old}: ${e.message}`); }
    }
    throw error;
  }
}

// All or nothing: on any failure the links, dependencies and record go back to
// how they were. Only links that have actually been made are ever recorded.
function link(ctx, source, agents) {
  const recorded = ctx.manifest?.links ?? {};
  const wanted = {};
  for (const agent of agents) {
    const root = path.join(ctx.home, AGENT_DIRS[agent]);
    for (const [name, target] of skillSources(ctx, source)) wanted[path.join(root, name)] = target;
  }
  // Check everything before changing anything.
  const taken = Object.entries(wanted).filter(([p, target]) =>
    lstat(p) && linkTarget(p) !== target && !(recorded[p] && linkTarget(p) === recorded[p]));
  if (taken.length) {
    die(`these names are already used by something this installer did not create; nothing changed:\n${
      taken.map(([p]) => `  ${p}${linkTarget(p) ? ` -> ${linkTarget(p)}` : ''}`).join('\n')
    }\nIf they come from another copy of Agentic Dev Factory, run its uninstall first.`);
  }
  if (ctx.manifest && ctx.manifest.source !== source) console.log(`switching the installed skills from ${ctx.manifest.source} to ${source}`);

  const links = { ...recorded };
  // Until everything is done the record keeps naming the old source.
  const undo = [];
  let transition;
  try {
    ensureVendor(ctx, undo);
    transition = reconcileDelegates(ctx, undo);
    for (const [p, target] of Object.entries(wanted)) {
      const before = linkTarget(p);
      if (before === target) {
        // Ours only if it is the very link we recorded: one somebody else repointed here is theirs.
        if (recorded[p] === before) links[p] = target;
        else {
          delete links[p];
          console.log(`left ${p}: already linked, but not by this installer`);
        }
        continue;
      }
      setLink(p, target);
      undo.push(() => (before === null ? removeLink(p) : setLink(p, before)));
      links[p] = target;
      writeManifest(ctx, { source: ctx.manifest?.source ?? source, links });
      console.log(`linked ${p}`);
    }
    // Drop links of skills this version no longer has, only where they are still ours.
    for (const [p, target] of Object.entries(recorded)) {
      const agentDir = path.dirname(p);
      const inScope = agents.some((a) => agentDir === path.join(ctx.home, AGENT_DIRS[a]));
      if (!inScope || wanted[p]) continue;
      if (linkTarget(p) === target) {
        fs.unlinkSync(p);
        undo.push(() => setLink(p, target));
        console.log(`removed ${p}`);
      }
      delete links[p];
    }
    writeManifest(ctx, { source, links, reconciliation: transition?.id });
  } catch (error) {
    unwind(undo);
    if (ctx.manifest) writeManifest(ctx, ctx.manifest);
    else fs.rmSync(ctx.manifestFile, { force: true });
    throw error;
  }
  finishDelegates(transition);
}

const installedAgents = (ctx) => Object.keys(AGENT_DIRS).filter((a) =>
  Object.keys(ctx.manifest?.links ?? {}).some((p) => path.dirname(p) === path.join(ctx.home, AGENT_DIRS[a])));

// ---- commands ---------------------------------------------------------------

function install(ctx) {
  const handed = process.env.ADF_HANDED_OVER === '1';
  // A git checkout is linked directly. Otherwise (npx) a managed clone is used:
  // links must never point into a temporary package cache.
  const checkout = lstat(path.join(ctx.self, '.git')) !== null;
  const managed = !checkout || isManaged(ctx, ctx.self);
  if (managed && !handed) {
    ensureManagedClone(ctx);
    // An existing install keeps its version; `update` and `--version` change it.
    const keep = ctx.manifest && !ctx.version && isManaged(ctx, ctx.manifest.source);
    const previous = keep ? null : moveManaged(ctx, ctx.version);
    console.log(`using ${describe(ctx.managedDir)}`);
    return handOver(ctx, ctx.managedDir, ['install', ...(ctx.agent ? ['--agent', ctx.agent] : [])],
      previous && (() => git(ctx.managedDir, 'checkout', '--quiet', '--detach', '--no-overwrite-ignore', previous)));
  }
  if (!managed && ctx.version) die('this is your own clone: check out the version with git, then run install');
  if (!onPath('claude') && !onPath('codex')) {
    console.log('warning: neither `claude` nor `codex` is on PATH; install one before using the skills');
  }
  const source = ctx.self;
  const installed = installedAgents(ctx);
  let agents = ctx.agent || !installed.length ? agentsOf(ctx.agent) : installed;
  if (ctx.manifest && ctx.manifest.source !== source) agents = [...new Set([...agents, ...installed])];
  link(ctx, source, agents);
  console.log(`installed ${describe(ctx.self)}. Start a session in your project and run /factory-run (Claude Code) or $factory-run (Codex).`);
}

function update(ctx) {
  const source = ctx.manifest?.source ?? die('not installed; run install first');
  if (!lstat(path.join(source, '.git'))) die(`the installed source ${source} is gone; run uninstall, then install`);
  // The record names the folder the clone was in, not wherever a link there now leads.
  if (linkTarget(ctx.managedDir) !== null && fs.existsSync(ctx.base) && path.join(real(ctx.base), 'app') === path.join(canonical(path.dirname(source)), path.basename(source))) {
    die(`${ctx.managedDir} is now a link to another folder, not the clone this installer made; nothing changed`);
  }
  if (process.env.ADF_HANDED_OVER !== '1') {
    let restore;
    if (isManaged(ctx, source)) {
      const previous = moveManaged(ctx, ctx.version);
      restore = () => git(source, 'checkout', '--quiet', '--detach', '--no-overwrite-ignore', previous);
    } else {
      if (ctx.version) die('this is your own clone: check out the version with git, then run install');
      if (git(source, 'status', '--porcelain')) die(`${source} has local changes; update it with git yourself. Nothing changed`);
      if (!gitOk(source, 'symbolic-ref', '-q', 'HEAD')) die(`${source} is not on a branch; after checking out a version, run install`);
      const previous = git(source, 'rev-parse', 'HEAD');
      git(source, 'fetch', '--quiet');
      git(source, 'merge', '--quiet', '--ff-only', '--no-overwrite-ignore', '@{upstream}');
      const branch = git(source, 'symbolic-ref', '--short', 'HEAD');
      restore = () => git(source, 'checkout', '--quiet', '--no-overwrite-ignore', '-B', branch, previous);
    }
    return handOver(ctx, source, ['update'], restore);
  }
  link(ctx, source, installedAgents(ctx));
  // Only a cache: failing to clear it must not undo a finished update.
  try { fs.rmSync(path.join(ctx.base, 'update-check.json'), { force: true }); } catch {}
  console.log(`now at ${describe(source)}. Sessions already open keep what they loaded; start a new one.`);
}

function uninstall(ctx) {
  if (!ctx.manifest) {
    reconcileDelegates(ctx, [], true, true);
    console.log('nothing installed by this installer');
    return;
  }
  const dirs = agentsOf(ctx.agent).map((a) => path.join(ctx.home, AGENT_DIRS[a]));
  const links = { ...ctx.manifest.links };
  const undo = [];
  try {
    for (const [p, target] of Object.entries(ctx.manifest.links)) {
      if (!dirs.includes(path.dirname(p))) continue;
      if (linkTarget(p) === target) {
        fs.unlinkSync(p);
        undo.push(() => fs.symlinkSync(target, p, WINDOWS ? 'junction' : null));
        console.log(`removed ${p}`);
      } else if (lstat(p)) console.log(`left ${p}: it is no longer the link this installer made`);
      delete links[p];
    }
    if (Object.keys(links).length) { writeManifest(ctx, { ...ctx.manifest, links }); return; }
    const transition = reconcileDelegates(ctx, undo, true, true);
    fs.rmSync(ctx.manifestFile, { force: true });
    finishDelegates(transition);
  } catch (e) { unwind(undo); throw e; }
  fs.rmSync(path.join(ctx.base, 'update-check.json'), { force: true });
  console.log(`kept ${ctx.vendorDir}${lstat(ctx.managedDir) ? ` and ${ctx.managedDir}` : ''}; delete them yourself if you do not need them`);
}

function asInstalled(ctx, command) {
  const source = ctx.manifest?.source;
  if (process.env.ADF_HANDED_OVER !== '1' && source && source !== ctx.self && fs.existsSync(path.join(source, 'scripts', 'cli.mjs'))) {
    return handOver(ctx, source, [command]);
  }
}

async function list(ctx) {
  await asInstalled(ctx, 'list');
  const source = ctx.manifest?.source ?? ctx.self;
  for (const [name, target] of skillSources(ctx, source)) {
    const where = Object.entries(AGENT_DIRS).filter(([, dir]) => linkTarget(path.join(ctx.home, dir, name)) === target).map(([a]) => a);
    console.log(`${name.padEnd(24)} ${where.length ? `installed: ${where.join(', ')}` : 'not installed'}`);
  }
}

// At most one remote lookup a day. Silent when offline or not installed.
function check(ctx) {
  const source = ctx.manifest?.source;
  if (!source) return;
  const cache = path.join(ctx.base, 'update-check.json');
  let seen;
  try { seen = JSON.parse(fs.readFileSync(cache, 'utf8')); } catch { seen = null; }
  if (!seen || Date.now() - seen.at > 24 * 3600 * 1000) {
    // A failed lookup counts for the day too, so an offline machine does not wait at every run.
    try { seen = { at: Date.now(), tag: newerRelease(source) }; } catch { seen = { at: Date.now(), tag: null }; }
    fs.writeFileSync(cache, JSON.stringify(seen));
  }
  if (seen.tag) console.log(`Agentic Dev Factory ${seen.tag} is available (installed: ${describe(source)}). Update when no run is active: node "${path.join(source, 'scripts', 'cli.mjs')}" update`);
}

async function status(ctx) {
  if (!ctx.manifest) { console.log('not installed'); return; }
  await asInstalled(ctx, 'status');
  const { source, links } = ctx.manifest;
  console.log(`source:  ${source} (${isManaged(ctx, source) ? 'managed' : 'your clone'})`);
  console.log(`version: ${describe(source)}`);
  const broken = Object.entries(links).filter(([p, t]) => linkTarget(p) !== t || !fs.existsSync(p));
  console.log(`links:   ${Object.keys(links).length - broken.length} ok, ${broken.length} broken or changed`);
  for (const [p] of broken) console.log(`  ${p}`);
  for (const v of VENDOR) {
    const dir = path.join(ctx.vendorDir, v.name);
    const state = !lstat(dir) ? 'missing' : gitOk(dir, 'rev-parse', 'HEAD') && git(dir, 'rev-parse', 'HEAD') === v.commit ? 'pinned' : 'not at the pinned commit';
    console.log(`${v.name}: ${state}`);
  }
  try { console.log(`update:  ${newerRelease(source) ?? 'none'}`); } catch { console.log('update:  could not check'); }
}

function main() {
  if (Number(process.versions.node.split('.')[0]) < 18) die(`Node.js 18 or later is needed; this is ${process.version}`);
  const opts = parse(process.argv.slice(2));
  const commands = { install, update, uninstall, list, check, status };
  if (!opts.command || opts.command === 'help') { console.log(HELP); return; }
  if (!Object.hasOwn(commands, opts.command)) die(`unknown command: ${opts.command}\n${HELP}`);
  if (spawnSync('git', ['--version'], { stdio: 'ignore' }).status !== 0) die('git is needed and was not found');
  return commands[opts.command](context(opts));
}

try {
  await main();
} catch (error) {
  console.error(`agentic-dev-factory: ${error instanceof Fail ? error.message : error.stderr?.toString().trim() || error.message}`);
  process.exit(1);
}
