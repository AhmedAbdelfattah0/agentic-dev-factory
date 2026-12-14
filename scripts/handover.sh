#!/usr/bin/env bash
# Hand an active Factory run over from a failed Claude lead to Codex, once.
#
# Called by the StopFailure hook in skills/factory-run/SKILL.md with the hook
# JSON on stdin. It acts only when the error is rate_limit, billing_error,
# server_error or authentication_failed, and exactly one session record under
# <main-checkout>/.factory/sessions/ has "Lead: claude <this session id>" and
# "State: active", and no earlier hand-over is recorded there. Then it names Codex as lead, transfers the Claude transcript
# with the Codex plugin, and starts `codex exec ... resume` in the background
# with the workspace sandbox, network access and automatic approval review.
# If the transfer fails, the lead is restored and nothing else happens.
# It never retries, waits on Codex or restarts anything.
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
  rate_limit|billing_error|server_error|authentication_failed) ;;
  *) note "error '$error' is not a provider failure; nothing done"; exit 0 ;;
esac
[ -n "$sid" ] && [ -n "$transcript" ] && [ -d "$cwd" ] || { note "incomplete hook input"; exit 0; }

common=$(git -C "$cwd" rev-parse --path-format=absolute --git-common-dir 2>/dev/null) ||
  { note "not in a Git repository; nothing done"; exit 0; }
sessions="$(dirname "$common")/.factory/sessions"

# The one active record whose lead is this Claude session.
record=""
count=0
for f in "$sessions"/*.md; do
  [ -f "$f" ] || continue
  grep -qxF "Lead: claude $sid" "$f" && grep -qx "State: active" "$f" || continue
  # Once per run: after any attempt, the scheduled check is the only retry.
  if grep -q "^Handover" "$f"; then note "hand-over already attempted for $f; nothing done"; exit 0; fi
  record=$f
  count=$((count + 1))
done
[ "$count" -eq 1 ] || { note "$count active records with this session as lead; nothing done"; exit 0; }

# Replace the Lead line, or append a line, through a temporary file.
set_lead() {
  local tmp="$record.tmp.$$"
  awk -v new="Lead: $1" '!done && /^Lead: / { print new; done = 1; next } { print }' "$record" >"$tmp" &&
    mv "$tmp" "$record"
}
add_line() { printf '%s\n' "$1" >>"$record"; }
now() { date '+%Y-%m-%d %H:%M:%S %Z'; }

set_lead "codex (taking over from claude $sid)" || { note "cannot update $record"; exit 0; }

fail() {
  set_lead "claude $sid"
  add_line "Handover failed: $(now), Claude stopped on $error: $1. Lead restored to claude $sid."
  note "$1; lead restored"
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

set_lead "codex $thread"
log="${record%.md}.codex.log"
prompt="\$factory-run Continue this Factory run as its lead. The Claude lead (session $sid) stopped on $error; this thread holds its conversation. The session record is $record. Follow the skill's resume rules."
cd "$cwd" || fail "cannot enter $cwd"
nohup codex exec --approve-for-me -c sandbox_workspace_write.network_access=true \
  resume "$thread" "$prompt" </dev/null >>"$log" 2>&1 &
add_line "Handover: $(now), Claude stopped on $error. Codex thread $thread is lead, pid $!, log $log. Handed over from claude $sid."
note "Codex thread $thread is now the lead (pid $!)"
exit 0
