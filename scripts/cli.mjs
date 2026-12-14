#!/usr/bin/env node
// Installer for Agentic Dev Factory: links the skills into Claude Code and Codex.
// Used by all three install methods. No dependencies. Run with --help.
//
// It creates symlinks and records them in ~/.agentic-dev-factory/install.json.
// It never replaces or removes anything that is not one of those links, and it
// never updates unless you run `update` or `install --version`.

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = process.env.ADF_REPO_URL || 'https://github.com/AhmedAbdelfattah0/agentic-dev-factory.git';
const VENDOR = [
  { name: 'delegate-skills', url: 'https://github.com/amElnagdy/delegate-skills', commit: 'b61f641b8a84a8be7659de9818cabefbb0e2eefb' },
  { name: 'security-audit-skill', url: 'https://github.com/cloudflare/security-audit-skill', commit: 'b76cf16b6b6b9d386f37ca15dbc8b4d292c9a7f6' },
];
const AGENT_DIRS = { claude: '.claude/skills', codex: '.agents/skills' };
const HELP = `Usage: agentic-dev-factory <command> [options]

  install     link the skills (safe to run again)
  update      move to the newest release and relink
  list        show the skills and where they are installed
  status      show version, source, links, dependencies and updates
  check       print one line if a newer release exists (checked once a day)
  uninstall   remove the links this installer made

  --agent claude|codex|both   which agent to install for or remove (default: both)
  --version <tag>             install or return to a release (managed installs)
  --home <dir>                use another home directory (for testing the installer)`;

class Fail extends Error {}
const die = (message) => { throw new Fail(message); };

const git = (dir, ...args) =>
  execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const gitOk = (dir, ...args) => spawnSync('git', ['-C', dir, ...args], { stdio: 'ignore' }).status === 0;
const lstat = (p) => { try { return fs.lstatSync(p); } catch { return null; } };
const linkTarget = (p) => (lstat(p)?.isSymbolicLink() ? fs.readlinkSync(p) : null);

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
  const base = path.join(opts.home, '.agentic-dev-factory');
  const ctx = {
    ...opts,
    base,
    managedDir: path.join(base, 'app'),
    manifestFile: path.join(base, 'install.json'),
    vendorDir: path.join(opts.home, '.factory', 'vendor'),
    self: fs.realpathSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..')),
  };
  ctx.manifest = null;
  if (fs.existsSync(ctx.manifestFile)) {
    try { ctx.manifest = JSON.parse(fs.readFileSync(ctx.manifestFile, 'utf8')); }
    catch { die(`${ctx.manifestFile} is not readable JSON; move it aside and run install again`); }
  }
  return ctx;
}

const isManaged = (ctx, dir) => lstat(ctx.managedDir) !== null && fs.realpathSync(ctx.managedDir) === dir;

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

// The newest release on the remote, if the checkout does not already contain it.
function newerRelease(dir) {
  const out = execFileSync('git', ['ls-remote', '--tags', git(dir, 'remote', 'get-url', 'origin')],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 8000 });
  const commits = new Map();
  for (const line of out.split('\n').filter(Boolean)) {
    const [sha, ref] = line.split('\t');
    const tag = ref.replace('refs/tags/', '').replace('^{}', '');
    if (ref.endsWith('^{}') || !commits.has(tag)) commits.set(tag, sha);
  }
  const tag = latestTag([...commits.keys()]);
  if (!tag || gitOk(dir, 'merge-base', '--is-ancestor', commits.get(tag), 'HEAD')) return null;
  return tag;
}

// ---- the managed checkout ---------------------------------------------------

function ensureManagedClone(ctx) {
  if (lstat(path.join(ctx.managedDir, '.git'))) return;
  if (lstat(ctx.managedDir)) die(`${ctx.managedDir} exists and is not a git clone; nothing changed`);
  fs.mkdirSync(ctx.base, { recursive: true });
  console.log(`cloning ${REPO} into ${ctx.managedDir}`);
  execFileSync('git', ['clone', '--quiet', REPO, ctx.managedDir], { stdio: 'inherit' });
}

function moveManaged(ctx, wanted) {
  const dir = ctx.managedDir;
  if (git(dir, 'status', '--porcelain')) die(`${dir} has local changes; commit or remove them, then run again. Nothing changed`);
  git(dir, 'fetch', '--quiet', '--tags', '--force', '--prune', 'origin');
  const ref = wanted ?? latestTag(git(dir, 'tag', '--list').split('\n')) ?? 'origin/main';
  if (!gitOk(dir, 'rev-parse', '--verify', '--quiet', `${ref}^{commit}`)) die(`no such version: ${ref}`);
  if (!gitOk(dir, 'cat-file', '-e', `${ref}:scripts/cli.mjs`)) die(`${ref} is older than this installer; nothing changed`);
  git(dir, 'checkout', '--quiet', '--detach', ref);
  return ref;
}

// Run the installer that belongs to the checked-out version, so its skill list and pins apply.
function handOver(ctx, source, args) {
  const result = spawnSync(process.execPath, [path.join(source, 'scripts', 'cli.mjs'), ...args, '--home', ctx.home],
    { stdio: 'inherit', env: { ...process.env, ADF_HANDED_OVER: '1' } });
  process.exit(result.status ?? 1);
}

// ---- dependencies -----------------------------------------------------------

function ensureVendor(ctx) {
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
    if (origin !== v.url || git(dir, 'status', '--porcelain')) {
      die(`${dir} is not at the pinned commit and has other changes or another origin; move it aside and run again`);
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
      }
      for (const v of missing) {
        fs.renameSync(path.join(tmp, v.name), path.join(ctx.vendorDir, v.name));
        console.log(`fetched ${v.name} at ${v.commit.slice(0, 7)}`);
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }
  for (const v of move) {
    const dir = path.join(ctx.vendorDir, v.name);
    git(dir, 'fetch', '--quiet', 'origin');
    git(dir, 'checkout', '--quiet', '--detach', v.commit);
    console.log(`moved ${v.name} to ${v.commit.slice(0, 7)}`);
  }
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

function link(ctx, source, agents) {
  const recorded = ctx.manifest?.links ?? {};
  const wanted = {};
  for (const agent of agents) {
    for (const [name, target] of skillSources(ctx, source)) wanted[path.join(ctx.home, AGENT_DIRS[agent], name)] = target;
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
  ensureVendor(ctx);
  const links = { ...recorded };
  for (const [p, target] of Object.entries(wanted)) {
    links[p] = target;
    if (linkTarget(p) === target) continue;
    fs.mkdirSync(path.dirname(p), { recursive: true });
    const tmp = `${p}.new-${process.pid}`;
    fs.symlinkSync(target, tmp);
    fs.renameSync(tmp, p);
    console.log(`linked ${p}`);
  }
  // Drop links of skills this version no longer has, only where they are still ours.
  for (const [p, target] of Object.entries(recorded)) {
    const agentDir = path.dirname(p);
    const inScope = agents.some((a) => agentDir === path.join(ctx.home, AGENT_DIRS[a]));
    if (!inScope || wanted[p]) continue;
    if (linkTarget(p) === target) { fs.unlinkSync(p); console.log(`removed ${p}`); }
    delete links[p];
  }
  writeManifest(ctx, { source, links });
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
    const ref = moveManaged(ctx, ctx.version);
    console.log(`using ${ref}`);
    handOver(ctx, ctx.managedDir, ['install', ...(ctx.agent ? ['--agent', ctx.agent] : [])]);
  }
  if (!managed && ctx.version) die('this is your own clone: check out the version with git, then run install');
  if (spawnSync('sh', ['-c', 'command -v claude || command -v codex'], { stdio: 'ignore' }).status !== 0) {
    console.log('warning: neither `claude` nor `codex` is on PATH; install one before using the skills');
  }
  link(ctx, fs.realpathSync(ctx.self), agentsOf(ctx.agent));
  console.log(`installed ${describe(ctx.self)}. Start a session in your project and run /factory-run (Claude Code) or $factory-run (Codex).`);
}

function update(ctx) {
  const source = ctx.manifest?.source ?? die('not installed; run install first');
  if (!lstat(path.join(source, '.git'))) die(`the installed source ${source} is gone; run uninstall, then install`);
  if (process.env.ADF_HANDED_OVER !== '1') {
    if (isManaged(ctx, source)) {
      console.log(`using ${moveManaged(ctx, ctx.version)}`);
    } else {
      if (ctx.version) die('this is your own clone: check out the version with git, then run update');
      if (git(source, 'status', '--porcelain')) die(`${source} has local changes; update it with git yourself. Nothing changed`);
      execFileSync('git', ['-C', source, 'pull', '--ff-only', '--quiet'], { stdio: 'inherit' });
    }
    handOver(ctx, source, ['update']);
  }
  link(ctx, source, installedAgents(ctx));
  fs.rmSync(path.join(ctx.base, 'update-check.json'), { force: true });
  console.log(`now at ${describe(source)}. Sessions already open keep what they loaded; start a new one.`);
}

function uninstall(ctx) {
  if (!ctx.manifest) { console.log('nothing installed by this installer'); return; }
  const dirs = agentsOf(ctx.agent).map((a) => path.join(ctx.home, AGENT_DIRS[a]));
  const links = { ...ctx.manifest.links };
  for (const [p, target] of Object.entries(ctx.manifest.links)) {
    if (!dirs.includes(path.dirname(p))) continue;
    if (linkTarget(p) === target) { fs.unlinkSync(p); console.log(`removed ${p}`); }
    else if (lstat(p)) console.log(`left ${p}: it is no longer the link this installer made`);
    delete links[p];
  }
  if (Object.keys(links).length) { writeManifest(ctx, { ...ctx.manifest, links }); return; }
  fs.rmSync(ctx.manifestFile, { force: true });
  fs.rmSync(path.join(ctx.base, 'update-check.json'), { force: true });
  console.log(`kept ${ctx.vendorDir}${lstat(ctx.managedDir) ? ` and ${ctx.managedDir}` : ''}; delete them yourself if you do not need them`);
}

function list(ctx) {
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
    try { seen = { at: Date.now(), tag: newerRelease(source) }; } catch { return; }
    fs.writeFileSync(cache, JSON.stringify(seen));
  }
  if (seen.tag) console.log(`Agentic Dev Factory ${seen.tag} is available (installed: ${describe(source)}). Update when no run is active: node ${path.join(source, 'scripts', 'cli.mjs')} update`);
}

function status(ctx) {
  if (!ctx.manifest) { console.log('not installed'); return; }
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
  if (process.platform === 'win32') die('native Windows is not supported; try WSL (untested)');
  if (Number(process.versions.node.split('.')[0]) < 18) die(`Node.js 18 or later is needed; this is ${process.version}`);
  const opts = parse(process.argv.slice(2));
  const commands = { install, update, uninstall, list, check, status };
  if (!opts.command || opts.command === 'help') { console.log(HELP); return; }
  if (!Object.hasOwn(commands, opts.command)) die(`unknown command: ${opts.command}\n${HELP}`);
  if (spawnSync('git', ['--version'], { stdio: 'ignore' }).status !== 0) die('git is needed and was not found');
  commands[opts.command](context(opts));
}

try {
  main();
} catch (error) {
  console.error(`agentic-dev-factory: ${error instanceof Fail ? error.message : error.stderr?.toString().trim() || error.message}`);
  process.exit(1);
}
