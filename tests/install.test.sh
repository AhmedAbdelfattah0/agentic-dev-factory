#!/usr/bin/env bash
# Installer tests. Uses a local bare copy of this repository as the remote and
# throwaway home directories; nothing outside a temporary folder is written.
# Needs git, node and network access for the five pinned dependencies.
set -uo pipefail

repo=$(cd "$(dirname "$0")/.." && pwd -P)
tmp=$(mktemp -d /tmp/adf-test.XXXXXX) || exit 1
tmp=$(cd "$tmp" && pwd -P)
trap 'rm -rf "$tmp"' EXIT
fails=0
check() { if eval "$2" >/dev/null 2>&1; then echo "ok   $1"; else echo "FAIL $1"; fails=$((fails + 1)); fi; }

export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.invalid GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.invalid
export GIT_CONFIG_NOSYSTEM=1

# The "remote": the working tree as it is now, tagged as two releases.
git init -q -b main "$tmp/src"
(cd "$repo" && git ls-files -co --exclude-standard) | while IFS= read -r f; do
  [ -f "$repo/$f" ] || continue
  mkdir -p "$tmp/src/$(dirname "$f")" && cp -p "$repo/$f" "$tmp/src/$f"
done
git -C "$tmp/src" add -A && git -C "$tmp/src" commit -qm one && git -C "$tmp/src" tag v0.1.0-beta.1
git init -q --bare -b main "$tmp/origin.git"
git -C "$tmp/src" push -q "$tmp/origin.git" main v0.1.0-beta.1
export ADF_REPO_URL="$tmp/origin.git"

release() { # tag: a new release that adds one skill
  mkdir -p "$tmp/src/skills/factory-extra" && printf -- '---\nname: factory-extra\ndescription: test\n---\n' >"$tmp/src/skills/factory-extra/SKILL.md"
  git -C "$tmp/src" add -A && git -C "$tmp/src" commit -qm "$1" && git -C "$tmp/src" tag "$1"
  git -C "$tmp/src" push -q "$tmp/origin.git" main "$1"
}

H="$tmp/home"; mkdir -p "$H/.claude/skills/my-own" "$H/.claude/skills"
echo mine >"$H/.claude/skills/my-own/SKILL.md"; echo keep >"$H/.claude/settings.json"
run() { HOME="$H" node "$H/.agentic-dev-factory/app/scripts/cli.mjs" "$@" --home "$H"; }
link() { readlink "$H/.$1/skills/$2"; }
pins() {
  local v="$H/.factory/vendor"
  [ "$(git -C "$v/delegate-skills" rev-parse HEAD)" = "${1:-b61f641b8a84a8be7659de9818cabefbb0e2eefb}" ] &&
  [ "$(git -C "$v/security-audit-skill" rev-parse HEAD)" = b76cf16b6b6b9d386f37ca15dbc8b4d292c9a7f6 ] &&
  [ "$(git -C "$v/review-skills" rev-parse HEAD)" = 092f8a83cbb781bc35dc43e26fe69841d529b8c5 ] &&
  [ "$(git -C "$v/guard-skills" rev-parse HEAD)" = 95a54f2e366aafa0c2fd5fb7ee7e9c18e6779bee ] &&
  [ "$(git -C "$v/design-hillclimb" rev-parse HEAD)" = b339976333ea47fb85fc8483bb823443a765912c ]
}

# --- one-line install ---------------------------------------------------------
check "uninstall on a fresh home leaves no managed folder" 'HOME="$H" node "$repo/scripts/cli.mjs" uninstall && [ ! -e "$H/.agentic-dev-factory" ]'
for branch in fresh current legacy; do
  occupied="$tmp/$branch"
  app="$occupied/.agentic-dev-factory/app"
  mutex="$occupied/.agentic-dev-factory/install.lock"
  mkdir -p "${app%/*}" "$occupied/.agents/skills/claude-delegate"
  : >"$mutex"
  echo personal >"$occupied/.agents/skills/claude-delegate/SKILL.md"
  if [ "$branch" != fresh ]; then
    git clone -q "$ADF_REPO_URL" "$app" || exit 1
    if [ "$branch" = legacy ]; then
      # A matching older checkout must not be dispatched before reservation.
      echo 'import fs from "node:fs"; fs.writeFileSync(process.env.HOME + "/entered", "legacy");' >"$app/scripts/cli.mjs"
      git -C "$app" commit -qm legacy -- scripts/cli.mjs || exit 1
    fi
  fi
  cp -R "$occupied" "$occupied-before" || exit 1
  out=$(HOME="$occupied" bash "$repo/install.sh" 2>&1); code=$?
  check "bootstrap refuses an empty reservation before changing a $branch home" \
    '[ "$code" = 1 ] && [[ "$out" == *"PIDs: unknown"*"delete $mutex and run again"* ]] && diff -r "$occupied-before" "$occupied"'
done
mutex="$H/.agentic-dev-factory/install.lock"
out=$(HOME="$H" bash "$repo/install.sh" 2>&1); code=$?
check "curl method: exits 0" '[ "$code" = 0 ]'
[ "$code" = 0 ] || echo "$out"
check "curl method: claude and codex linked into the managed clone" \
  '[ "$(link claude factory-run)" = "$H/.agentic-dev-factory/app/skills/factory-run" ] && [ "$(link agents factory-run)" = "$H/.agentic-dev-factory/app/skills/factory-run" ]'
check "every link resolves" 'for l in "$H"/.claude/skills/factory-* "$H"/.agents/skills/factory-*; do [ -e "$l/SKILL.md" ] || exit 1; done'
check "dependencies cloned at their pins" 'pins'
check "security alias" '[ "$(link agents factory-security-audit)" = "$H/.factory/vendor/security-audit-skill/skills/security-audit" ]'
check "installed the release tag" '[ "$(git -C "$H/.agentic-dev-factory/app" describe --tags)" = v0.1.0-beta.1 ]'
check "own skill and settings untouched" '[ "$(cat "$H/.claude/skills/my-own/SKILL.md")" = mine ] && [ "$(cat "$H/.claude/settings.json")" = keep ]'
check "repeat install: exits 0, links nothing new" 'o=$(HOME="$H" bash "$repo/install.sh") && ! printf %s "$o" | grep -q "^linked"'
check "status: all links ok" 'run status | grep -q "12 ok, 0 broken"'
check "list: shows installed" 'run list | grep -q "factory-run .*claude, codex"'
check "check: quiet when current" '[ -z "$(run check)" ]'

echo personal >"$mutex.stale-backup"
node -e 'console.log(JSON.stringify({pids: [process.pid, process.ppid], host: require("os").hostname(), started: 1}))' >"$mutex"
cp "$mutex" "$tmp/owner"
cp "$H/.agentic-dev-factory/install.json" "$tmp/installed"
for command in install update uninstall 'update --version v0.1.0-beta.1'; do
  out=$(run $command 2>&1); code=$?
  check "$command: live child still holds a dead parent's reservation" '[ "$code" = 1 ] && [[ "$out" == *"PIDs: "*", $$,"*"every host sharing this home"*"Only after confirmation, delete $mutex"* ]] && cmp "$tmp/owner" "$mutex" && cmp "$tmp/installed" "$H/.agentic-dev-factory/install.json" && [ -L "$H/.claude/skills/factory-run" ]'
done
rm "$mutex"
check "a personal stale-named backup survives acquisition and release" 'run install && [ ! -e "$mutex" ] && [ "$(cat "$mutex.stale-backup")" = personal ]'

# --- update and rollback -------------------------------------------------------
release v0.1.0-beta.2
cat >"$tmp/gate.cjs" <<'EOF'
const fs = require('node:fs'), rename = fs.renameSync;
fs.renameSync = function(from, to) {
  if (to.endsWith('/install.lock')) throw Error('PID publication failed');
  return rename(from, to);
};
EOF
out=$(NODE_OPTIONS="--require=$tmp/gate.cjs" run update 2>&1); code=$?
check "failed PID publication reports the error, restores the app and releases the lock" '[ "$code" = 1 ] && [[ "$out" == *"PID publication failed"* ]] && [ ! -e "$mutex" ] && [ "$(git -C "$H/.agentic-dev-factory/app" describe --tags)" = v0.1.0-beta.1 ] && cmp "$tmp/installed" "$H/.agentic-dev-factory/install.json" && [ ! -L "$H/.claude/skills/factory-extra" ]'
rm -f "$H/.agentic-dev-factory/update-check.json"
check "check: reports the newer release" 'run check | grep -q "v0.1.0-beta.2 is available"'
check "check: does not update by itself" '[ ! -e "$H/.claude/skills/factory-extra" ]'
run update >/dev/null 2>&1
check "update: new release and its new skill linked" '[ -e "$H/.claude/skills/factory-extra/SKILL.md" ] && [ "$(git -C "$H/.agentic-dev-factory/app" describe --tags)" = v0.1.0-beta.2 ]'
run update --version v0.1.0-beta.1 >/dev/null 2>&1
check "rollback: earlier release, extra link removed" '[ ! -L "$H/.claude/skills/factory-extra" ] && [ ! -L "$H/.agents/skills/factory-extra" ] && [ -e "$H/.claude/skills/factory-run/SKILL.md" ]'
check "unknown version: refused, nothing moved" '! run update --version v9.9.9 && [ "$(git -C "$H/.agentic-dev-factory/app" describe --tags)" = v0.1.0-beta.1 ]'

# A release that pins another dependency commit moves the clean clone, and rollback moves it back.
old=$(git -C "$H/.factory/vendor/delegate-skills" rev-parse HEAD)
other=$(git -C "$H/.factory/vendor/delegate-skills" rev-parse HEAD~1)
sed -i.bak "s/$old/$other/" "$tmp/src/scripts/cli.mjs" && rm "$tmp/src/scripts/cli.mjs.bak"
release v0.1.0-beta.3
run update >/dev/null 2>&1
check "update across a dependency pin change" 'pins "$other"'
run update --version v0.1.0-beta.1 >/dev/null 2>&1
check "rollback restores the earlier pin" 'pins'

# The first move succeeds; a nonexistent second pin must unwind it.
cp -a "$H/.agents/skills" "$tmp/links-before"
cp "$H/.agentic-dev-factory/install.json" "$tmp/before.json"
git -C "$H/.factory/vendor/delegate-skills" archive f36c3db skills/claude-delegate | tar -x -C "$H/.agents"
cp -a "$H/.agents/skills/claude-delegate" "$tmp/global-before"
sed -i.bak 's/092f8a83cbb781bc35dc43e26fe69841d529b8c5/1111111111111111111111111111111111111111/' "$tmp/src/scripts/cli.mjs"
git -C "$tmp/src" commit -qm broken -- scripts/cli.mjs && git -C "$tmp/src" tag broken && git -C "$tmp/src" push -q "$tmp/origin.git" broken
out=$(run update --version broken 2>&1); code=$?
check "failure after moving first dependency" '[ "$code" != 0 ] && [[ "$out" == *"moved delegate-skills"* ]]'
same_links() {
  local p
  for p in "$tmp/links-before"/factory-*; do
    [ "$(readlink "$p")" = "$(link agents "${p##*/}")" ] || return 1
  done
}
check "failed pin rolls back dependencies before reconciliation; agents links, manifest and global unchanged" 'pins && cmp "$tmp/before.json" "$H/.agentic-dev-factory/install.json" && diff -r "$tmp/global-before" "$H/.agents/skills/claude-delegate" && same_links'
mv "$tmp/src/scripts/cli.mjs.bak" "$tmp/src/scripts/cli.mjs"
git -C "$tmp/src" commit -qm valid -- scripts/cli.mjs

# --- uninstall ------------------------------------------------------------------
echo mine >"$H/.agents/skills/claude-delegate/personal"
GIT_TRACE="$tmp/edited.trace" run install >/dev/null 2>&1; code=$?
check "personal delegate needs no fetch" '[ "$code" = 0 ] && [ -s "$tmp/edited.trace" ] && ! grep -q "git fetch" "$tmp/edited.trace" && [ -f "$H/.agents/skills/claude-delegate/personal" ]'
rm "$H/.agents/skills/claude-delegate/personal"
out=$(run install 2>&1); code=$?
check "unchanged older delegate reconciled" '[ "$code" = 0 ] && [[ "$out" == *"reconciled"* ]]'
rm "$H/.agents/skills/factory-vapt" && mkdir "$H/.agents/skills/factory-vapt" && echo theirs >"$H/.agents/skills/factory-vapt/SKILL.md"
run uninstall --agent codex >/dev/null 2>&1
check "uninstall one agent: claude kept" '[ -L "$H/.claude/skills/factory-run" ] && [ ! -e "$H/.agents/skills/factory-run" ]'
check "uninstall: a replaced entry is left alone" '[ "$(cat "$H/.agents/skills/factory-vapt/SKILL.md")" = theirs ]'
cat >"$tmp/after-remove.cjs" <<'EOF'
const fs = require('node:fs'), remove = fs.rmSync;
fs.rmSync = function(file, ...args) {
  remove(file, ...args);
  if (file.endsWith('/install.json')) process.exit(72);
};
EOF
NODE_OPTIONS="--require=$tmp/after-remove.cjs" run uninstall >/dev/null 2>&1; code=$?
check "interrupted after uninstall commit" '[ "$code" = 72 ] && [ ! -e "$H/.agentic-dev-factory/install.json" ] && [ -f "$H/.factory/reconcile/claude-delegate.pending.json" ]'
out=$(run uninstall 2>&1); code=$?
check "uninstall without manifest finishes committed recovery" '[ "$code" = 0 ] && [[ "$out" == *"finished interrupted transition"* ]] && [ -z "$(ls -A "$H/.factory/reconcile")" ] && diff -r "$tmp/global-before" "$H/.agents/skills/claude-delegate"'
check "uninstall: links gone, manifest removed" '[ ! -L "$H/.claude/skills/factory-run" ] && [ ! -e "$H/.agentic-dev-factory/install.json" ]'
check "uninstall: own skill and settings untouched" '[ "$(cat "$H/.claude/skills/my-own/SKILL.md")" = mine ] && [ "$(cat "$H/.claude/settings.json")" = keep ]'

# --- collisions and one agent ----------------------------------------------------
H="$tmp/home2"; mkdir -p "$H/.claude/skills/factory-review"; echo theirs >"$H/.claude/skills/factory-review/SKILL.md"
out=$(HOME="$H" bash "$repo/install.sh" 2>&1); code=$?
check "collision: refused and named" '[ "$code" != 0 ] && printf %s "$out" | grep -q "factory-review"'
check "collision: nothing linked, theirs intact" '[ ! -e "$H/.claude/skills/factory-run" ] && [ "$(cat "$H/.claude/skills/factory-review/SKILL.md")" = theirs ]'
H="$tmp/home3"; mkdir -p "$H"
mkdir "$tmp/linked-base" && ln -s "$tmp/linked-base" "$H/.agentic-dev-factory"
HOME="$H" bash "$repo/install.sh" --agent codex >/dev/null 2>&1
check "codex only through a linked managed base" '[ -L "$H/.agents/skills/factory-run" ] && [ ! -e "$H/.claude" ] && [ ! -e "$tmp/linked-base/install.lock" ]'

# --- clone method: links follow the working copy -----------------------------------
H="$tmp/home4"; mkdir -p "$H"
git clone -q "$tmp/origin.git" "$tmp/myclone"
HOME="$H" node "$tmp/myclone/scripts/cli.mjs" install --home "$H" --agent claude >/dev/null 2>&1
check "clone method: linked into the clone" '[ "$(link claude factory-run)" = "$tmp/myclone/skills/factory-run" ]'
echo "local edit" >>"$tmp/myclone/skills/factory-run/SKILL.md"
check "clone method: an edit is visible without reinstalling" 'grep -q "local edit" "$H/.claude/skills/factory-run/SKILL.md"'
check "clone method: update refuses a dirty clone" '! HOME="$H" node "$tmp/myclone/scripts/cli.mjs" update --home "$H"'
o=$(HOME="$H" bash "$repo/install.sh" --agent claude 2>&1)
check "installing from another source says it is switching" 'printf %s "$o" | grep -q "switching the installed skills" && [ "$(link claude factory-run)" = "$H/.agentic-dev-factory/app/skills/factory-run" ]'

# --- package method: run from a copy without .git, as npx does ----------------------
H="$tmp/home5"; mkdir -p "$H"
git -C "$tmp/src" archive --format=tar HEAD | (mkdir -p "$tmp/pkg" && tar -x -C "$tmp/pkg")
HOME="$H" node "$tmp/pkg/scripts/cli.mjs" install --home "$H" >/dev/null 2>&1
check "package method: linked into the managed clone, not the package" '[ "$(link claude factory-run)" = "$H/.agentic-dev-factory/app/skills/factory-run" ]'
rm -rf "$tmp/pkg"
check "package method: links survive removing the package" '[ -e "$H/.claude/skills/factory-run/SKILL.md" ]'

# --- ownership and recovery ----------------------------------------------------
H="$tmp/home6"; mkdir -p "$H/.claude/skills"
HOME="$H" bash "$repo/install.sh" --agent claude >/dev/null 2>&1
app="$H/.agentic-dev-factory/app"
HOME="$H" run uninstall >/dev/null 2>&1
ln -s "$app/skills/factory-run" "$H/.claude/skills/factory-run"
HOME="$H" run install --agent claude >/dev/null 2>&1; run uninstall >/dev/null 2>&1
check "a link you made yourself survives uninstall" '[ -L "$H/.claude/skills/factory-run" ]'
rm "$H/.claude/skills/factory-run"

run install --agent claude >/dev/null 2>&1
run update --version v0.1.0-beta.1 >/dev/null 2>&1
HOME="$H" bash "$repo/install.sh" >/dev/null 2>&1
check "rerun after rollback keeps the version and the agents" '[ "$(git -C "$app" describe --tags)" = v0.1.0-beta.1 ] && [ ! -e "$H/.agents" ]'

mkdir -p "$H/.claude/skills/factory-extra"
check "failed update: exits non-zero" '! run update'
check "failed update: previous release restored" '[ "$(git -C "$app" describe --tags)" = v0.1.0-beta.1 ]'
rm -rf "$H/.claude/skills/factory-extra"

git -C "$tmp/src" commit -q --allow-empty -m tip && git -C "$tmp/src" push -q "$tmp/origin.git" main
run update --version main >/dev/null 2>&1
check "--version main follows the remote branch" '[ "$(git -C "$app" rev-parse HEAD)" = "$(git -C "$tmp/src" rev-parse HEAD)" ]'
run update >/dev/null 2>&1
check "update never goes backwards" '[ "$(git -C "$app" rev-parse HEAD)" = "$(git -C "$tmp/src" rev-parse HEAD)" ]'

run install --agent codex >/dev/null 2>&1
git clone -q "$tmp/origin.git" "$tmp/other"
HOME="$H" node "$tmp/other/scripts/cli.mjs" install --home "$H" --agent claude >/dev/null 2>&1
check "switching source moves every installed agent" '[ "$(link claude factory-run)" = "$tmp/other/skills/factory-run" ] && [ "$(link agents factory-run)" = "$tmp/other/skills/factory-run" ]'

v="$H/.factory/vendor/delegate-skills"
rm -f "$v/.git/agentic-dev-factory"; git -C "$v" checkout -q --detach HEAD~1; at=$(git -C "$v" rev-parse HEAD)
check "a dependency clone it did not make is not moved" '! HOME="$H" node "$tmp/other/scripts/cli.mjs" install --home "$H" && [ "$(git -C "$v" rev-parse HEAD)" = "$at" ]'

H="$tmp/home7"; mkdir -p "$H/.agents/skills"; chmod 500 "$H/.agents/skills"
if ! touch "$H/.agents/skills/probe" 2>/dev/null; then
  HOME="$H" bash "$repo/install.sh" >/dev/null 2>&1
  run uninstall >/dev/null 2>&1
  check "a half-finished install can be uninstalled" '[ ! -L "$H/.claude/skills/factory-run" ]'
fi
chmod 700 "$H/.agents/skills"

# A link that fails part way undoes the earlier ones and claims nothing.
H="$tmp/home8"; mkdir -p "$H/.agents"; : >"$H/.agents/skills"
check "failure part way: exits non-zero" '! HOME="$H" bash "$repo/install.sh"'
check "failure part way: earlier links undone, nothing recorded" '[ ! -L "$H/.claude/skills/factory-run" ] && [ ! -e "$H/.agentic-dev-factory/install.json" ]'

# Switching source and failing leaves the old install exactly as it was.
H="$tmp/home9"; mkdir -p "$H"
HOME="$H" bash "$repo/install.sh" --agent claude >/dev/null 2>&1
before=$(cat "$H/.agentic-dev-factory/install.json"); mkdir -p "$H/.agents"; : >"$H/.agents/skills"
check "failed switch: exits non-zero" '! HOME="$H" node "$tmp/other/scripts/cli.mjs" install --home "$H" --agent both'
check "failed switch: links and record unchanged" '[ "$(link claude factory-run)" = "$H/.agentic-dev-factory/app/skills/factory-run" ] && [ "$(cat "$H/.agentic-dev-factory/install.json")" = "$before" ]'

H="$tmp/home10"; mkdir -p "$H/.agentic-dev-factory"; ln -s "$H/nowhere.json" "$H/.agentic-dev-factory/install.json"
check "a broken record link is refused and kept" '! HOME="$H" bash "$repo/install.sh" && [ -L "$H/.agentic-dev-factory/install.json" ]'

check "install.sh refuses --home" '! HOME="$H" bash "$repo/install.sh" --home "$tmp/x"'

if [ "$fails" -eq 0 ]; then echo "all passed"; else echo "$fails failed"; exit 1; fi
