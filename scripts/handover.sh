#!/usr/bin/env bash
# Hand an active Factory run over from a failed Claude lead to Codex.
#
# Called by a StopFailure hook (skills/factory-run/SKILL.md, or
# settings/factory-hooks.json for `claude --bg`) with the hook JSON on stdin.
# It never edits the session record. It acts only on a provider or account
# error, when exactly one record under <main-checkout>/.factory/sessions/ has
# unique headers "Lead: claude <this session id>" and "State: active", with no
# pending Stop, marker or lift. It takes the run with `mkdir <record>.handover` (if that exists, it
# does nothing), transfers the Claude transcript with the Codex plugin and
# starts `codex exec ... resume` in the background (workspace sandbox, network,
# automatic approval review). It writes the thread, pid and log into that
# directory for information. A stop before launch releases the hand-over;
# a stop after launch requests termination and keeps the evidence. It never
# retries, waits for termination or restarts anything.
#
# Needs: git, node, codex, the Codex plugin for Claude Code.
# FACTORY_CODEX_COMPANION overrides where codex-companion.mjs is found.
set -uo pipefail

note() { printf 'handover: %s\n' "$*" >&2; }

case "$(uname -s)" in
  MINGW* | MSYS* | CYGWIN*) note "automatic hand-over is not supported on Windows; nothing done"; exit 0 ;;
esac

fields=$(node -e '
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

record=""
count=0
for f in "$(dirname "$common")"/.factory/sessions/*.md; do
  [ -f "$f" ] && grep -qxF "Lead: claude $sid" "$f" && grep -qx "State: active" "$f" || continue
  record=$f
  count=$((count + 1))
done
[ "$count" -eq 1 ] || { note "no single active record led by this session; nothing done"; exit 0; }

# The transcript holds every run of this conversation, so a ruling against Codex
# in any of its records keeps the whole conversation here.
for f in "$(dirname "$record")"/*.md; do
  if grep -qF "$sid" "$f" && grep -qiE '^Hand-over:[[:space:]]*off' "$f"; then
    note "hand-over is off for this conversation ($f); nothing done"; exit 0
  fi
done

stop="${record%.md}.stop"
dir="${record%.md}.handover"
# A request can precede the marker. Only a later exact confirmation clears it.
no_stop() {
  local lift
  awk '
    sub(/^Stop pending: /, "")   { pending[$0] = 1; next }
    sub(/^Stop confirmed: /, "") { delete pending[$0] }
    END { for (line in pending) exit 1 }
  ' "$record" || return 1
  [ ! -e "$stop" ] || return 1
  for lift in "$stop".lifting-*; do [ ! -e "$lift" ] || return 1; done
}
still_mine() {
  awk -v lead="Lead: claude $sid" '
    /^Lead:/  { leads++; mine = ($0 == lead) }
    /^State:/ { states++; active = ($0 == "State: active") }
    END { exit !(leads == 1 && mine && states == 1 && active) }
  ' "$record"
}
still_mine && no_stop || { note "run not eligible; hand-over skipped"; exit 0; }
mkdir "$dir" 2>/dev/null || { note "$dir exists; nothing done"; exit 0; }
# The owner may remove the directory and a later failure create a new one, so
# everything written or removed below first checks it is still this process's.
token="$sid $$ $RANDOM"
printf '%s\n' "$token" >"$dir/owner" || { rm -f "$dir/owner"; rmdir "$dir"; note "cannot write $dir/owner"; exit 0; }
owns() { [ "$(cat "$dir/owner" 2>/dev/null)" = "$token" ]; }
give_up() {
  if owns; then rm -f "$dir/info" "$dir/owner" "$dir/codex.log"
    if rmdir "$dir"; then note "$1; $dir removed"; else note "$1; remove $dir by hand"; fi
  else note "$1; $dir now belongs to another hand-over and is left alone"; fi
  exit 0
}
# The owner may have resumed or reassigned the run since it was read.
still_mine && no_stop || give_up "run no longer eligible"

companion=${FACTORY_CODEX_COMPANION:-}
if [ -z "$companion" ]; then
  for c in "$HOME"/.claude/plugins/cache/openai-codex/codex/*/scripts/codex-companion.mjs; do
    [ -f "$c" ] && companion=$c
  done
fi
command -v codex >/dev/null 2>&1 || give_up "codex is not installed"
[ -n "$companion" ] && [ -f "$companion" ] || give_up "the Codex plugin (codex-companion.mjs) was not found"

out=$(node "$companion" transfer --cwd "$cwd" --source "$transcript" --json 2>&1) ||
  give_up "transfer failed: $(printf '%s' "$out" | tr '\n' ' ' | cut -c1-300)"
thread=$(printf '%s' "$out" | node -e '
  let s = ""; process.stdin.on("data", d => s += d).on("end", () => {
    try { console.log(JSON.parse(s).threadId || ""); } catch { console.log(""); }
  });')
case "$thread" in
  ""|*[!A-Za-z0-9._-]*) give_up "transfer gave no thread id" ;;
esac
owns && still_mine && no_stop || give_up "run changed during transfer"

log="$dir/codex.log"
printf 'thread %s\nfrom claude %s after %s, %s\n' "$thread" "$sid" "$error" "$(date)" >"$dir/info"
prompt="\$factory-run Continue this Factory run as its lead. You are Codex thread $thread. The Claude lead (session $sid) stopped on $error; this thread holds its conversation. The session record is $record. Follow the skill's resume rules."
cd "$cwd" || give_up "cannot enter $cwd"
owns && still_mine && no_stop || give_up "run changed before Codex launch"
nohup codex exec --approve-for-me -c sandbox_workspace_write.network_access=true \
  resume "$thread" "$prompt" </dev/null >>"$log" 2>&1 &
codex_pid=$!
# Recorded at once, so a stop issued from now on can find the process.
owns && printf 'pid %s\nlog %s\n' "$codex_pid" "$log" >>"$dir/info"
# The shell's own job, not the hand-over directory, identifies what we can signal.
request_codex_term() {
  [ "$(jobs -p %+ 2>/dev/null)" = "$codex_pid" ] && kill -TERM %+ 2>/dev/null
}
# A launch that dies at once is not a hand-over: give the lead back.
sleep 5
if ! no_stop; then
  if request_codex_term; then
    note "stop noticed during startup; TERM sent to Codex pid $codex_pid"
  else
    note "stop noticed during startup; no signal confirmed for Codex pid $codex_pid"
  fi
  owns || note "$dir was returned or replaced and is left alone"
  note "cessation verification pending for Codex pid $codex_pid and its descendants"
  exit 0
fi
if ! kill -0 "$codex_pid" 2>/dev/null && ! wait "$codex_pid"; then
  owns || give_up "Codex did not start"
  # One rename releases the lead and keeps the log.
  failed="${record%.md}.handover-failed-$codex_pid"
  mv "$dir" "$failed" || give_up "Codex did not start and its log could not be kept"
  [ -e "$dir" ] || note "Codex did not start; see $failed/codex.log"
  exit 0
fi
owns || { note "$dir was returned or replaced while Codex was starting"; request_codex_term; exit 0; }
note "Codex thread $thread now leads (pid $codex_pid)"
exit 0
