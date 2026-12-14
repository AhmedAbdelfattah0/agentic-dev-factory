#!/usr/bin/env bash
# Hand an active Factory run over from a failed Claude lead to Codex.
#
# Called by a StopFailure hook (skills/factory-run/SKILL.md, or
# settings/factory-hooks.json for `claude --bg`) with the hook JSON on stdin.
# It acts only on a provider or account error, and only when exactly one
# session record under <main-checkout>/.factory/sessions/ has
# "Lead: claude <this session id>" and "State: active".
#
# Under one lock per record (mkdir <record>.lock) it writes a pending
# take-over on the Lead line, transfers the Claude transcript with the Codex
# plugin, and then, only if the record still shows that same pending take-over
# and State: active, either names the Codex thread as lead and starts
# `codex exec ... resume` in the background (workspace sandbox, network,
# automatic approval review) or, if the transfer failed, restores the Claude
# lead. Every attempt is noted in the record. It never retries, waits on Codex
# or restarts anything; a second concurrent attempt finds the lock and stops.
#
# Needs: git, node, codex, the Codex plugin for Claude Code.
# FACTORY_CODEX_COMPANION overrides where codex-companion.mjs is found.
set -uo pipefail

note() { printf 'handover: %s\n' "$*" >&2; }

input=$(cat)
fields=$(printf '%s' "$input" | node -e '
  let s = ""; process.stdin.on("data", d => s += d).on("end", () => {
    let j = {}; try { j = JSON.parse(s); } catch {}
    for (const k of ["session_id", "transcript_path", "cwd", "error"])
      console.log(String(j[k] ?? "").replace(/[\r\n]/g, " "));
  });') || { note "cannot read the hook input"; exit 0; }
{ IFS= read -r sid; IFS= read -r transcript; IFS= read -r cwd; IFS= read -r error; } <<<"$fields"

case "$error" in
  rate_limit|billing_error|server_error|authentication_failed|model_not_found|oauth_org_not_allowed|account_on_hold|cloud_credential_error) ;;
  *) note "error '$error' is not a provider or account failure; nothing done"; exit 0 ;;
esac
[ -n "$sid" ] && [ -n "$transcript" ] && [ -d "$cwd" ] || { note "incomplete hook input"; exit 0; }

common=$(git -C "$cwd" rev-parse --path-format=absolute --git-common-dir 2>/dev/null) ||
  { note "not in a Git repository; nothing done"; exit 0; }
sessions="$(dirname "$common")/.factory/sessions"

find_record() {
  record=""
  local count=0 f
  for f in "$sessions"/*.md; do
    [ -f "$f" ] && grep -qxF "Lead: claude $sid" "$f" && grep -qx "State: active" "$f" || continue
    record=$f
    count=$((count + 1))
  done
  [ "$count" -eq 1 ]
}
find_record || { note "no single active record led by this session; nothing done"; exit 0; }

lock="$record.lock"
mkdir "$lock" 2>/dev/null || { note "another ownership change holds $lock; nothing done"; exit 0; }
trap 'rmdir "$lock" 2>/dev/null' EXIT
# Re-check under the lock.
grep -qxF "Lead: claude $sid" "$record" && grep -qx "State: active" "$record" ||
  { note "record changed before the lock; nothing done"; exit 0; }

now() { date '+%Y-%m-%d %H:%M:%S %Z'; }
add_line() { printf '%s\n' "$1" >>"$record" || note "cannot write to $record"; }
# Replace the Lead line through a temporary file, then confirm it.
set_lead() {
  local tmp="$record.tmp.$$"
  awk -v new="Lead: $1" '!done && /^Lead: / { print new; done = 1; next } { print }' "$record" >"$tmp" &&
    mv "$tmp" "$record" && grep -qxF "Lead: $1" "$record"
}
still_pending() { grep -qxF "Lead: $pending" "$record" && grep -qx "State: active" "$record"; }

pending="pending take-over by codex from claude $sid ($(now), pid $$)"
set_lead "$pending" || { note "cannot write the pending take-over to $record"; exit 0; }

fail() {
  if still_pending; then
    set_lead "claude $sid" || note "could not restore the Claude lead in $record"
    add_line "Handover failed: $(now), Claude stopped on $error: $1. Lead restored to claude $sid."
  else
    add_line "Handover abandoned: $(now), the record changed during the take-over ($1)."
  fi
  note "$1"
  exit 0
}

command -v codex >/dev/null 2>&1 || fail "codex is not installed"
companion=${FACTORY_CODEX_COMPANION:-}
if [ -z "$companion" ]; then
  for c in "$HOME"/.claude/plugins/cache/openai-codex/codex/*/scripts/codex-companion.mjs; do
    [ -f "$c" ] && companion=$c
  done
fi
[ -n "$companion" ] && [ -f "$companion" ] || fail "the Codex plugin (codex-companion.mjs) was not found"

out=$(node "$companion" transfer --cwd "$cwd" --source "$transcript" --json 2>&1) ||
  fail "transfer failed: $(printf '%s' "$out" | tr '\n' ' ' | cut -c1-300)"
thread=$(printf '%s' "$out" | node -e '
  let s = ""; process.stdin.on("data", d => s += d).on("end", () => {
    try { console.log(JSON.parse(s).threadId || ""); } catch { console.log(""); }
  });')
case "$thread" in
  ""|*[!A-Za-z0-9._-]*) fail "transfer gave no thread id: $(printf '%s' "$out" | tr '\n' ' ' | cut -c1-300)" ;;
esac

cd "$cwd" || fail "cannot enter $cwd"
still_pending || fail "transferred to Codex thread $thread, but the run is no longer pending this take-over; Codex not started"
set_lead "codex $thread" || fail "cannot name Codex thread $thread as lead"
log="${record%.md}.codex.log"
prompt="\$factory-run Continue this Factory run as its lead. The Claude lead (session $sid) stopped on $error; this thread holds its conversation. The session record is $record. Follow the skill's resume rules."
nohup codex exec --approve-for-me -c sandbox_workspace_write.network_access=true \
  resume "$thread" "$prompt" </dev/null >>"$log" 2>&1 &
add_line "Handover: $(now), Claude stopped on $error. Codex thread $thread is lead, pid $!, log $log. Handed over from claude $sid."
note "Codex thread $thread is now the lead (pid $!)"
exit 0
